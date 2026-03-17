const BASE_URL = "https://graph.facebook.com/v19.0";

async function callApi(endpoint: string, body: unknown): Promise<void> {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.META_WHATSAPP_TOKEN}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Meta WhatsApp API error ${res.status}: ${err}`);
  }
}

/** Envía un mensaje de texto plano al número indicado */
export async function sendText(to: string, body: string): Promise<void> {
  const phoneNumberId = process.env.META_PHONE_NUMBER_ID!;
  await callApi(`/${phoneNumberId}/messages`, {
    messaging_product: "whatsapp",
    to,
    type: "text",
    text: { body },
  });
}

/** Envía un menú numerado como lista interactiva */
export async function sendList(
  to: string,
  header: string,
  bodyText: string,
  items: { id: string; title: string; description?: string }[]
): Promise<void> {
  const phoneNumberId = process.env.META_PHONE_NUMBER_ID!;
  await callApi(`/${phoneNumberId}/messages`, {
    messaging_product: "whatsapp",
    to,
    type: "interactive",
    interactive: {
      type: "list",
      header: { type: "text", text: header },
      body: { text: bodyText },
      action: {
        button: "Ver opciones",
        sections: [
          {
            title: "Opciones",
            rows: items.map((item) => ({
              id: item.id,
              title: item.title,
              description: item.description ?? "",
            })),
          },
        ],
      },
    },
  });
}

/** Envía una plantilla aprobada por Meta (ej. trial_reminder) */
export async function sendTemplate(
  to: string,
  templateName: string,
  languageCode: string,
  components: unknown[] = []
): Promise<void> {
  const phoneNumberId = process.env.META_PHONE_NUMBER_ID!;
  await callApi(`/${phoneNumberId}/messages`, {
    messaging_product: "whatsapp",
    to,
    type: "template",
    template: {
      name: templateName,
      language: { code: languageCode },
      components,
    },
  });
}
