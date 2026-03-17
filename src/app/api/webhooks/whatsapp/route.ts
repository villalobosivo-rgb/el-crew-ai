import { NextRequest, NextResponse } from "next/server";
import { verifyMetaSignature } from "@/lib/crypto";
import { handleOnboarding } from "@/lib/onboarding";
import { createServiceClient } from "@/lib/supabase/service";
import { sendText } from "@/lib/meta-whatsapp";
import {
  approveAndSendDraft,
  getLatestPendingApproval,
  regenerateDraft,
} from "@/lib/agents/carmen";
import {
  approveCalendar,
  getLatestPendingCalendar,
} from "@/lib/agents/marcos";
import type { WhatsAppWebhookBody } from "@/types";

// GET — verificación del webhook por Meta
export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get("hub.mode");
  const token = req.nextUrl.searchParams.get("hub.verify_token");
  const challenge = req.nextUrl.searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.META_WEBHOOK_VERIFY_TOKEN) {
    return new Response(challenge ?? "", { status: 200 });
  }

  return new Response("Forbidden", { status: 403 });
}

// POST — mensajes entrantes de WhatsApp
export async function POST(req: NextRequest) {
  // 1. Leer body crudo ANTES de parsear (necesario para HMAC)
  const rawBody = await req.text();

  // 2. Verificar firma HMAC-SHA256
  const signature = req.headers.get("x-hub-signature-256") ?? "";
  if (!verifyMetaSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Firma inválida" }, { status: 403 });
  }

  // 3. Parsear el payload
  const body = JSON.parse(rawBody) as WhatsAppWebhookBody;

  // 4. Responder 200 INMEDIATAMENTE — Meta requiere <5 segundos
  // El procesamiento ocurre de forma asíncrona
  processWhatsAppMessage(body).catch((err) =>
    console.error("Error procesando mensaje de WhatsApp:", err)
  );

  return NextResponse.json({ status: "ok" });
}

async function processWhatsAppMessage(body: WhatsAppWebhookBody) {
  const entry = body.entry?.[0];
  const changes = entry?.changes?.[0];
  const value = changes?.value;

  if (!value?.messages?.length) return; // Solo procesar mensajes, ignorar status updates

  const message = value.messages[0];
  const senderPhone = message.from;
  const messageText = message.text?.body?.trim() ?? "";

  if (!messageText || message.type !== "text") return;

  const supabase = createServiceClient();

  // Verificar si el número pertenece a un dueño de negocio registrado
  const { data: business } = await supabase
    .from("businesses")
    .select("id, name, phone_whatsapp, status")
    .eq("phone_whatsapp", senderPhone)
    .maybeSingle();

  if (!business) {
    // Número desconocido → flujo de onboarding
    await handleOnboarding(senderPhone, messageText);
    return;
  }

  // Negocio pausado → avisar
  if (business.status === "paused" || business.status === "cancelled") {
    await sendText(
      senderPhone,
      `⚠️ Tu negocio *${business.name}* está pausado. ` +
        `Para reactivarlo, actualizá tu suscripción en ${process.env.NEXT_PUBLIC_APP_URL}.`
    );
    return;
  }

  // Identificar intención del mensaje
  const lower = messageText.toLowerCase();
  const isApproval = ["ok", "sí", "si", "aprobado", "aprobá", "listo", "dale"].includes(lower);
  const isChange = lower.startsWith("cambiar");

  if (isApproval) {
    await handleApproval(business.id, senderPhone);
    return;
  }

  if (isChange) {
    const instruction = messageText.replace(/^cambiar\s*/i, "").trim();
    await handleChange(business.id, senderPhone, instruction);
    return;
  }

  // Mensaje general — respuesta informativa
  await sendText(
    senderPhone,
    `Hola! 👋 Recibí tu mensaje en *el crew ai*.\n\n` +
      `Para gestionar tus agentes, entrá al dashboard: ${process.env.NEXT_PUBLIC_APP_URL}\n\n` +
      `Si estás esperando aprobar algo, respondé *OK* para aprobar o *cambiar [instrucción]* para ajustar.`
  );
}

async function handleApproval(businessId: string, phone: string) {
  // Verificar si hay un borrador de Carmen pendiente
  const carmenPending = await getLatestPendingApproval(businessId);
  if (carmenPending) {
    await approveAndSendDraft(carmenPending.id);
    return;
  }

  // Verificar si hay un calendario de Marcos pendiente
  const marcosPending = await getLatestPendingCalendar(businessId);
  if (marcosPending) {
    await approveCalendar(businessId);
    return;
  }

  await sendText(phone, "No hay nada pendiente de aprobar en este momento 😊");
}

async function handleChange(businessId: string, phone: string, instruction: string) {
  const carmenPending = await getLatestPendingApproval(businessId);
  if (carmenPending) {
    await regenerateDraft(businessId, carmenPending.id, instruction);
    return;
  }

  await sendText(
    phone,
    `Anotado. Para cambios al calendario de posts, ` +
      `entrá al dashboard: ${process.env.NEXT_PUBLIC_APP_URL}`
  );
}
