import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { tgSendText } from "@/lib/telegram";
import { handleTelegramOnboarding } from "@/lib/onboarding-telegram";
import {
  approveAndSendDraft,
  getLatestPendingApproval,
  regenerateDraft,
} from "@/lib/agents/carmen";
import {
  approveCalendar,
  getLatestPendingCalendar,
} from "@/lib/agents/marcos";

/**
 * POST — mensajes entrantes de Telegram
 *
 * Setup:
 * 1. Creá un bot en @BotFather → obtener TELEGRAM_BOT_TOKEN
 * 2. Exponer con ngrok: ngrok http 3001
 * 3. Registrar webhook:
 *    GET /api/webhooks/telegram/setup?url=https://TU-NGROK.ngrok.io
 */
export async function POST(req: NextRequest) {
  // Verificar secret token (Telegram lo envía en el header)
  const secretToken = req.headers.get("x-telegram-bot-api-secret-token");
  if (secretToken !== process.env.TELEGRAM_SECRET_TOKEN) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();

  // Responder 200 inmediatamente — mismo patrón que WhatsApp
  processTelegramMessage(body).catch((err) =>
    console.error("[Telegram] Error procesando mensaje:", err)
  );

  return NextResponse.json({ ok: true });
}

/**
 * GET — registrar el webhook automáticamente
 * Ejemplo: GET /api/webhooks/telegram/setup?url=https://abc123.ngrok.io
 */
export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  if (!url) {
    return NextResponse.json({ error: "Falta parámetro ?url=" }, { status: 400 });
  }

  const { registerTelegramWebhook } = await import("@/lib/telegram");
  await registerTelegramWebhook(`${url}/api/webhooks/telegram`);

  return NextResponse.json({ ok: true, webhook: `${url}/api/webhooks/telegram` });
}

async function processTelegramMessage(body: TelegramUpdate) {
  const message = body.message;
  if (!message?.text) return;

  const chatId = message.chat.id;
  const messageText = message.text.trim();

  // Usamos el chat_id como identificador (equivalente al phone en WhatsApp)
  const identifier = `tg:${chatId}`;

  const supabase = createServiceClient();

  // Verificar si ya tiene un negocio registrado con este chat_id
  const { data: business } = await supabase
    .from("businesses")
    .select("id, name, status")
    .eq("phone_whatsapp", identifier)
    .maybeSingle();

  if (!business) {
    await handleTelegramOnboarding(chatId, identifier, messageText);
    return;
  }

  if (business.status === "paused" || business.status === "cancelled") {
    await tgSendText(
      chatId,
      `⚠️ Tu negocio *${business.name}* está pausado.\n` +
        `Para reactivarlo: ${process.env.NEXT_PUBLIC_APP_URL}`
    );
    return;
  }

  const lower = messageText.toLowerCase();
  const isApproval = ["ok", "sí", "si", "aprobado", "listo", "dale", "/ok"].includes(lower);
  const isChange = lower.startsWith("cambiar") || lower.startsWith("/cambiar");

  if (isApproval) {
    await handleApproval(business.id, chatId);
    return;
  }

  if (isChange) {
    const instruction = messageText.replace(/^\/?cambiar\s*/i, "").trim();
    await handleChange(business.id, chatId, instruction);
    return;
  }

  await tgSendText(
    chatId,
    `👋 Hola! Soy el asistente de *el crew ai*.\n\n` +
      `Respondé *OK* para aprobar o *cambiar [instrucción]* para ajustar.\n\n` +
      `Dashboard: ${process.env.NEXT_PUBLIC_APP_URL}`
  );
}

async function handleApproval(businessId: string, chatId: number) {
  const carmenPending = await getLatestPendingApproval(businessId);
  if (carmenPending) {
    await approveAndSendDraft(carmenPending.id);
    await tgSendText(chatId, "✅ ¡Listo! Borrador enviado.");
    return;
  }

  const marcosPending = await getLatestPendingCalendar(businessId);
  if (marcosPending) {
    await approveCalendar(businessId);
    await tgSendText(chatId, "✅ ¡Calendario aprobado! Marcos publicará automáticamente.");
    return;
  }

  await tgSendText(chatId, "No hay nada pendiente de aprobar 😊");
}

async function handleChange(businessId: string, chatId: number, instruction: string) {
  const carmenPending = await getLatestPendingApproval(businessId);
  if (carmenPending) {
    await regenerateDraft(businessId, carmenPending.id, instruction);
    await tgSendText(chatId, "✍️ Regenerando el borrador con tus instrucciones...");
    return;
  }

  await tgSendText(
    chatId,
    `Anotado. Para cambios al calendario, entrá al dashboard: ${process.env.NEXT_PUBLIC_APP_URL}`
  );
}

interface TelegramUpdate {
  message?: {
    chat: { id: number };
    text?: string;
    from?: { id: number; first_name?: string };
  };
}
