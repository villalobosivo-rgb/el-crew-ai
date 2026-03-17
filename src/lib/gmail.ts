import { google } from "googleapis";
import { decrypt } from "./crypto";

interface GmailTokens {
  access_token: string;
  refresh_token: string;
  expiry_date?: number;
}

function getOAuth2Client(tokens: GmailTokens) {
  const auth = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
  auth.setCredentials(tokens);
  return auth;
}

export function decryptGmailTokens(ciphertext: string): GmailTokens {
  return JSON.parse(decrypt(ciphertext)) as GmailTokens;
}

export interface EmailSummary {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
  category: "urgente" | "info" | "spam";
}

/**
 * Obtiene emails de las últimas 24 horas.
 * No persiste el contenido completo — solo metadatos + snippet.
 */
export async function getRecentEmails(
  tokens: GmailTokens
): Promise<EmailSummary[]> {
  const auth = getOAuth2Client(tokens);
  const gmail = google.gmail({ version: "v1", auth });

  const after = Math.floor((Date.now() - 24 * 60 * 60 * 1000) / 1000);

  const list = await gmail.users.messages.list({
    userId: "me",
    q: `after:${after} -category:promotions`,
    maxResults: 50,
  });

  if (!list.data.messages?.length) return [];

  const emails: EmailSummary[] = [];

  for (const msg of list.data.messages.slice(0, 20)) {
    const detail = await gmail.users.messages.get({
      userId: "me",
      id: msg.id!,
      format: "metadata",
      metadataHeaders: ["Subject", "From", "Date"],
    });

    const headers = detail.data.payload?.headers ?? [];
    const get = (name: string) =>
      headers.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value ?? "";

    emails.push({
      id: msg.id!,
      threadId: msg.threadId!,
      subject: get("Subject"),
      from: get("From"),
      date: get("Date"),
      snippet: detail.data.snippet ?? "",
      category: "info", // Carmen lo categoriza después con Claude
    });
  }

  return emails;
}

/**
 * Obtiene el contenido completo de un hilo de email (en memoria, no se persiste).
 */
export async function getThreadContent(
  tokens: GmailTokens,
  threadId: string
): Promise<string> {
  const auth = getOAuth2Client(tokens);
  const gmail = google.gmail({ version: "v1", auth });

  const thread = await gmail.users.threads.get({
    userId: "me",
    id: threadId,
    format: "full",
  });

  const messages = thread.data.messages ?? [];
  const parts: string[] = [];

  for (const msg of messages) {
    const headers = msg.payload?.headers ?? [];
    const from = headers.find((h) => h.name === "From")?.value ?? "";
    const date = headers.find((h) => h.name === "Date")?.value ?? "";

    let body = "";
    const payload = msg.payload;
    if (payload?.body?.data) {
      body = Buffer.from(payload.body.data, "base64").toString("utf8");
    } else if (payload?.parts) {
      const textPart = payload.parts.find((p) => p.mimeType === "text/plain");
      if (textPart?.body?.data) {
        body = Buffer.from(textPart.body.data, "base64").toString("utf8");
      }
    }

    parts.push(`[${date}] De: ${from}\n${body.slice(0, 2000)}`);
  }

  return parts.join("\n\n---\n\n");
}

/**
 * Envía un email desde la cuenta del dueño usando un borrador generado por Carmen.
 */
export async function sendEmail(
  tokens: GmailTokens,
  to: string,
  subject: string,
  body: string,
  threadId?: string
): Promise<void> {
  const auth = getOAuth2Client(tokens);
  const gmail = google.gmail({ version: "v1", auth });

  const emailLines = [
    `To: ${to}`,
    `Subject: ${subject}`,
    `Content-Type: text/plain; charset=utf-8`,
    "",
    body,
  ];

  const raw = Buffer.from(emailLines.join("\r\n"))
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  await gmail.users.messages.send({
    userId: "me",
    requestBody: {
      raw,
      threadId,
    },
  });
}
