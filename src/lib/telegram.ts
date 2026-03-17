/**
 * Telegram Bot API — capa de envío para testing del MVP
 * Reemplaza meta-whatsapp.ts cuando no hay credenciales de Meta disponibles
 */

const BASE = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}`;

async function callTelegram(method: string, body: object): Promise<void> {
  const res = await fetch(`${BASE}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    console.error(`[Telegram] ${method} failed:`, text);
  }
}

/** Enviar mensaje de texto simple */
export async function tgSendText(chatId: number | string, text: string): Promise<void> {
  await callTelegram("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "Markdown",
  });
}

/** Enviar menú de opciones numeradas (simula sendList de WhatsApp) */
export async function tgSendOptions(
  chatId: number | string,
  header: string,
  body: string,
  items: { id: string; title: string }[]
): Promise<void> {
  const optionsList = items.map((item) => `• ${item.title}`).join("\n");
  await callTelegram("sendMessage", {
    chat_id: chatId,
    text: `*${header}*\n\n${body}\n\n${optionsList}`,
    parse_mode: "Markdown",
  });
}

/** Registrar el webhook de Telegram (llamar una vez al setup) */
export async function registerTelegramWebhook(webhookUrl: string): Promise<void> {
  const res = await fetch(`${BASE}/setWebhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      url: webhookUrl,
      secret_token: process.env.TELEGRAM_SECRET_TOKEN,
      allowed_updates: ["message"],
    }),
  });
  const json = await res.json();
  console.log("[Telegram] setWebhook:", json);
}
