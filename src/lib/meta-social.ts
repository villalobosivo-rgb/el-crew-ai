const BASE_URL = "https://graph.facebook.com/v19.0";

/**
 * Publica una foto o un post de texto en una Página de Facebook.
 * Retorna el ID del post publicado.
 */
export async function publishToFacebook(
  pageId: string,
  accessToken: string,
  message: string,
  imageUrl?: string
): Promise<string> {
  const endpoint = imageUrl
    ? `/${pageId}/photos`
    : `/${pageId}/feed`;

  const body: Record<string, string> = {
    message,
    access_token: accessToken,
  };
  if (imageUrl) body.url = imageUrl;

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Facebook Graph API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.id as string;
}

/**
 * Publica en una cuenta de Instagram Business.
 * Proceso de 2 pasos: crear container → publicar container.
 * Retorna el ID del media publicado.
 */
export async function publishToInstagram(
  igAccountId: string,
  accessToken: string,
  caption: string,
  imageUrl?: string
): Promise<string> {
  // Paso 1: crear container de media
  const containerBody: Record<string, string> = {
    caption,
    access_token: accessToken,
  };

  if (imageUrl) {
    containerBody.image_url = imageUrl;
    containerBody.media_type = "IMAGE";
  } else {
    // Post solo de texto no está soportado en Instagram; usar imagen de placeholder
    containerBody.media_type = "IMAGE";
    containerBody.image_url = `${process.env.NEXT_PUBLIC_APP_URL}/placeholder-post.jpg`;
  }

  const containerRes = await fetch(
    `${BASE_URL}/${igAccountId}/media`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(containerBody),
    }
  );

  if (!containerRes.ok) {
    const err = await containerRes.text();
    throw new Error(`Instagram media container error ${containerRes.status}: ${err}`);
  }

  const { id: containerId } = await containerRes.json();

  // Paso 2: publicar el container
  const publishRes = await fetch(
    `${BASE_URL}/${igAccountId}/media_publish`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        creation_id: containerId,
        access_token: accessToken,
      }),
    }
  );

  if (!publishRes.ok) {
    const err = await publishRes.text();
    throw new Error(`Instagram publish error ${publishRes.status}: ${err}`);
  }

  const { id: mediaId } = await publishRes.json();
  return mediaId as string;
}

/**
 * Obtiene métricas básicas de un post de Facebook.
 */
export async function getFacebookPostInsights(
  postId: string,
  accessToken: string
): Promise<{ reach: number; impressions: number }> {
  const res = await fetch(
    `${BASE_URL}/${postId}/insights?metric=post_reach,post_impressions&access_token=${accessToken}`
  );

  if (!res.ok) return { reach: 0, impressions: 0 };

  const data = await res.json();
  const reach = data.data?.find((d: { name: string; values: { value: number }[] }) => d.name === "post_reach")?.values?.[0]?.value ?? 0;
  const impressions = data.data?.find((d: { name: string; values: { value: number }[] }) => d.name === "post_impressions")?.values?.[0]?.value ?? 0;
  return { reach, impressions };
}
