import Anthropic from "@anthropic-ai/sdk";
import { createServiceClient } from "../supabase/service";
import { decrypt } from "../crypto";
import { getRecentEmails, getThreadContent, sendEmail, decryptGmailTokens } from "../gmail";
import { getTodaysEvents, decryptCalendarTokens } from "../google-calendar";
import { sendText } from "../meta-whatsapp";
import { canCarmenProcessEmail } from "../rate-limiter";
import {
  getCarmenSystemPrompt,
  getCarmenEmailDraftPrompt,
} from "./prompts";
import { randomBytes } from "crypto";
import type { Business, AgentConfig } from "@/types";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function getBusinessAndConfig(businessId: string): Promise<{
  business: Business;
  config: AgentConfig;
}> {
  const supabase = createServiceClient();

  const { data: business, error: bErr } = await supabase
    .from("businesses")
    .select("*")
    .eq("id", businessId)
    .single();
  if (bErr || !business) throw new Error(`Negocio no encontrado: ${businessId}`);

  const { data: config, error: cErr } = await supabase
    .from("agent_configs")
    .select("*")
    .eq("business_id", businessId)
    .eq("agent_name", "carmen")
    .single();
  if (cErr || !config) throw new Error(`Config de Carmen no encontrada para: ${businessId}`);

  return { business, config };
}

/**
 * Genera y envía el resumen diario al dueño por WhatsApp.
 * n8n llama este método L-V a las 7am.
 */
export async function generateDailySummary(businessId: string): Promise<void> {
  const { business, config } = await getBusinessAndConfig(businessId);

  if (!config.is_active || !config.gmail_token) {
    console.log(`Carmen inactiva o sin Gmail para negocio ${businessId}`);
    return;
  }

  const tokens = decryptGmailTokens(config.gmail_token.ciphertext);
  const calendarTokens = decryptCalendarTokens(config.gmail_token.ciphertext);

  const [emails, events] = await Promise.all([
    getRecentEmails(tokens),
    getTodaysEvents(calendarTokens),
  ]);

  // Clasificar emails con Claude
  const classification = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2000,
    system: getCarmenSystemPrompt(business.name, business.type),
    messages: [
      {
        role: "user",
        content: `Clasificá y resumí estos ${emails.length} emails de las últimas 24 horas.
Para cada email urgente, indicá por qué es urgente.
Emails: ${JSON.stringify(emails.map((e) => ({
          subject: e.subject,
          from: e.from,
          snippet: e.snippet,
        })))}

Eventos de hoy/mañana: ${JSON.stringify(events.map((e) => ({
          summary: e.summary,
          start: e.start,
          location: e.location,
        })))}

Generá el resumen de WhatsApp con emojis para que sea fácil de leer.`,
      },
    ],
  });

  const summary =
    classification.content[0].type === "text"
      ? classification.content[0].text
      : "";

  await sendText(business.phone_whatsapp, `☀️ *Buenos días — Resumen de Carmen*\n\n${summary}`);

  const supabase = createServiceClient();
  await supabase.from("activity_log").insert({
    business_id: businessId,
    agent_name: "carmen",
    action_type: "daily_summary",
    description: `Resumen diario enviado — ${emails.length} emails procesados, ${events.length} eventos`,
    status: "completed",
  });
}

/**
 * Genera un borrador de respuesta para un email y lo envía al dueño para aprobación.
 */
export async function proposeEmailDraft(
  businessId: string,
  threadId: string,
  instruction?: string
): Promise<void> {
  const { business, config } = await getBusinessAndConfig(businessId);

  if (!(await canCarmenProcessEmail(businessId))) {
    await sendText(
      business.phone_whatsapp,
      "⚠️ *Carmen* — Ya se procesaron 50 emails hoy. El límite diario se resetea mañana."
    );
    return;
  }

  if (!config.gmail_token) throw new Error("Carmen no tiene Gmail conectado");

  const tokens = decryptGmailTokens(config.gmail_token.ciphertext);
  const threadContent = await getThreadContent(tokens, threadId);

  const draft = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1000,
    system: getCarmenSystemPrompt(business.name, business.type),
    messages: [
      {
        role: "user",
        content: getCarmenEmailDraftPrompt(
          business.name,
          business.tone,
          threadContent,
          instruction
        ),
      },
    ],
  });

  const draftText =
    draft.content[0].type === "text" ? draft.content[0].text : "";

  const approvalToken = randomBytes(32).toString("hex");

  const supabase = createServiceClient();
  await supabase.from("activity_log").insert({
    business_id: businessId,
    agent_name: "carmen",
    action_type: "email_draft",
    description: `Borrador generado para hilo: ${threadId}`,
    metadata: { thread_id: threadId, draft_body: draftText },
    status: "pending_approval",
    approval_token: approvalToken,
  });

  await sendText(
    business.phone_whatsapp,
    `📧 *Carmen — Borrador de respuesta*\n\n${draftText}\n\n` +
      `Respondé *OK* para enviar este email, o *cambiar [instrucción]* para ajustarlo.`
  );
}

/**
 * Ejecuta el envío de un borrador aprobado.
 * Se llama cuando el dueño responde "OK" en WhatsApp.
 */
export async function approveAndSendDraft(activityLogId: string): Promise<void> {
  const supabase = createServiceClient();

  const { data: entry } = await supabase
    .from("activity_log")
    .select("*")
    .eq("id", activityLogId)
    .eq("status", "pending_approval")
    .single();

  if (!entry) throw new Error("Entrada no encontrada o ya aprobada");

  const { business, config } = await getBusinessAndConfig(entry.business_id);
  if (!config.gmail_token) throw new Error("Sin Gmail conectado");

  const tokens = decryptGmailTokens(config.gmail_token.ciphertext);
  const metadata = entry.metadata as { thread_id: string; draft_body: string; to?: string; subject?: string };

  await sendEmail(
    tokens,
    metadata.to ?? "",
    metadata.subject ?? "Re:",
    metadata.draft_body,
    metadata.thread_id
  );

  await supabase
    .from("activity_log")
    .update({ status: "completed", approved_at: new Date().toISOString(), approval_token: null })
    .eq("id", activityLogId);

  await sendText(business.phone_whatsapp, "✅ *Carmen* — Email enviado con éxito.");
}

/**
 * Regenera un borrador con instrucciones de cambio del dueño.
 */
export async function regenerateDraft(
  businessId: string,
  activityLogId: string,
  instruction: string
): Promise<void> {
  const supabase = createServiceClient();

  const { data: entry } = await supabase
    .from("activity_log")
    .select("*")
    .eq("id", activityLogId)
    .single();

  if (!entry) throw new Error("Entrada no encontrada");

  const metadata = entry.metadata as { thread_id: string };

  // Cancelar el token anterior
  await supabase
    .from("activity_log")
    .update({ approval_token: null, status: "failed" })
    .eq("id", activityLogId);

  // Generar nuevo borrador con la instrucción
  await proposeEmailDraft(businessId, metadata.thread_id, instruction);
}

/**
 * Obtiene el último activity_log con pending_approval de Carmen para un negocio.
 */
export async function getLatestPendingApproval(businessId: string) {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("activity_log")
    .select("*")
    .eq("business_id", businessId)
    .eq("agent_name", "carmen")
    .eq("status", "pending_approval")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data;
}

export { decrypt };
