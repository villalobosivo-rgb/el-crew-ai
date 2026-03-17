import { google } from "googleapis";
import { decrypt } from "./crypto";

interface CalendarTokens {
  access_token: string;
  refresh_token: string;
  expiry_date?: number;
}

function getOAuth2Client(tokens: CalendarTokens) {
  const auth = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
  auth.setCredentials(tokens);
  return auth;
}

export function decryptCalendarTokens(ciphertext: string): CalendarTokens {
  return JSON.parse(decrypt(ciphertext)) as CalendarTokens;
}

export interface CalendarEvent {
  id: string;
  summary: string;
  start: string;
  end: string;
  location?: string;
  description?: string;
}

/**
 * Obtiene eventos de hoy y mañana del calendario del dueño.
 */
export async function getTodaysEvents(
  tokens: CalendarTokens
): Promise<CalendarEvent[]> {
  const auth = getOAuth2Client(tokens);
  const calendar = google.calendar({ version: "v3", auth });

  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 2);
  tomorrow.setHours(0, 0, 0, 0);

  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const res = await calendar.events.list({
    calendarId: "primary",
    timeMin: todayStart.toISOString(),
    timeMax: tomorrow.toISOString(),
    singleEvents: true,
    orderBy: "startTime",
    maxResults: 20,
  });

  const events = res.data.items ?? [];

  return events.map((e) => ({
    id: e.id ?? "",
    summary: e.summary ?? "(Sin título)",
    start: e.start?.dateTime ?? e.start?.date ?? "",
    end: e.end?.dateTime ?? e.end?.date ?? "",
    location: e.location ?? undefined,
    description: e.description ?? undefined,
  }));
}

/**
 * Crea un evento en el calendario del dueño.
 */
export async function createEvent(
  tokens: CalendarTokens,
  summary: string,
  startDateTime: string,
  endDateTime: string,
  description?: string
): Promise<string> {
  const auth = getOAuth2Client(tokens);
  const calendar = google.calendar({ version: "v3", auth });

  const res = await calendar.events.insert({
    calendarId: "primary",
    requestBody: {
      summary,
      description,
      start: { dateTime: startDateTime, timeZone: "America/Costa_Rica" },
      end: { dateTime: endDateTime, timeZone: "America/Costa_Rica" },
    },
  });

  return res.data.id ?? "";
}
