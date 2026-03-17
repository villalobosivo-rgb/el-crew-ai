import Anthropic from "@anthropic-ai/sdk";
import { createServiceClient } from "../supabase/service";
import { sendText } from "../meta-whatsapp";
import { publishToInstagram, publishToFacebook, getFacebookPostInsights } from "../meta-social";
import { decrypt } from "../crypto";
import { canMarcosPublish } from "../rate-limiter";
import {
  getMarcoSystemPrompt,
  getMarcoCalendarPrompt,
  getMarcoWeeklyReportPrompt,
} from "./prompts";
import { randomBytes } from "crypto";
import type { Business, AgentConfig, ContentPost } from "@/types";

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
    .eq("agent_name", "marcos")
    .single();
  if (cErr || !config) throw new Error(`Config de Marcos no encontrada para: ${businessId}`);

  return { business, config };
}

function getMondayOfCurrentWeek(): Date {
  const now = new Date();
  const day = now.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diff);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

/**
 * Genera y propone un calendario de 3 posts para la semana.
 * n8n llama este método los lunes a las 8am.
 */
export async function generateWeeklyCalendar(businessId: string): Promise<void> {
  const { business, config } = await getBusinessAndConfig(businessId);

  if (!config.is_active) {
    console.log(`Marcos inactivo para negocio ${businessId}`);
    return;
  }

  const supabase = createServiceClient();
  const weekOf = getMondayOfCurrentWeek().toISOString().split("T")[0];

  // Obtener posts recientes para contexto (no repetir)
  const { data: recentCalendars } = await supabase
    .from("content_calendar")
    .select("posts")
    .eq("business_id", businessId)
    .order("week_of", { ascending: false })
    .limit(4);

  const recentPosts = (recentCalendars ?? [])
    .flatMap((c: { posts: ContentPost[] }) => c.posts)
    .map((p: ContentPost) => p.caption)
    .join("\n");

  // Generar calendario con Claude
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2000,
    system: getMarcoSystemPrompt(business.name, business.type, business.tone),
    messages: [
      {
        role: "user",
        content: getMarcoCalendarPrompt(
          business.name,
          business.type,
          business.tone,
          business.products_info ?? "",
          business.keywords ?? [],
          weekOf,
          recentPosts
        ),
      },
    ],
  });

  const rawText =
    response.content[0].type === "text" ? response.content[0].text : "{}";

  let calendarData: { posts: ContentPost[] };
  try {
    calendarData = JSON.parse(rawText);
  } catch {
    throw new Error(`Marcos generó JSON inválido: ${rawText.slice(0, 200)}`);
  }

  // Asignar approval_token a cada post y calcular scheduled_at
  const monday = getMondayOfCurrentWeek();
  const dayMap: Record<string, number> = {
    lunes: 0, martes: 1, miércoles: 2, jueves: 3,
    viernes: 4, sábado: 5, domingo: 6,
  };

  const posts: ContentPost[] = calendarData.posts.map((post) => {
    const dayOffset = dayMap[post.day.toLowerCase()] ?? 0;
    const scheduledDate = new Date(monday);
    scheduledDate.setDate(monday.getDate() + dayOffset);
    const [hours, minutes] = post.time.split(":").map(Number);
    scheduledDate.setHours(hours, minutes, 0, 0);

    return {
      ...post,
      scheduled_at: scheduledDate.toISOString(),
      published_at: null,
      approval_token: randomBytes(32).toString("hex"),
    };
  });

  // Guardar en content_calendar
  await supabase.from("content_calendar").upsert({
    business_id: businessId,
    week_of: weekOf,
    posts,
    status: "pending",
    updated_at: new Date().toISOString(),
  });

  // Formatear propuesta para WhatsApp
  const proposal = posts
    .map(
      (p, i) =>
        `*Post ${i + 1} — ${p.day} ${p.time}*\n${p.caption}\n` +
        `📷 ${p.image_suggestion}\n` +
        `🏷️ ${p.hashtags.slice(0, 5).map((h) => `#${h}`).join(" ")}\n` +
        `📱 ${p.platforms.join(" + ")}`
    )
    .join("\n\n───────────\n\n");

  await sendText(
    business.phone_whatsapp,
    `📅 *Marcos — Propuesta de posts para la semana*\n\n${proposal}\n\n` +
      `Respondé *OK* para aprobar todos, o *cambiar [instrucción]* para ajustar.`
  );

  await supabase.from("activity_log").insert({
    business_id: businessId,
    agent_name: "marcos",
    action_type: "post_proposal",
    description: `Calendario semanal propuesto para la semana del ${weekOf}`,
    status: "pending_approval",
    approval_token: randomBytes(16).toString("hex"),
  });
}

/**
 * Publica un post específico del calendario.
 * n8n llama este método en el momento programado, después de la aprobación.
 */
export async function publishPost(
  businessId: string,
  calendarId: string,
  postIndex: number
): Promise<void> {
  const { business, config } = await getBusinessAndConfig(businessId);

  if (!(await canMarcosPublish(businessId))) {
    await sendText(
      business.phone_whatsapp,
      "⚠️ *Marcos* — Se alcanzó el límite de 7 posts esta semana."
    );
    return;
  }

  const supabase = createServiceClient();
  const { data: calendar } = await supabase
    .from("content_calendar")
    .select("*")
    .eq("id", calendarId)
    .single();

  if (!calendar) throw new Error(`Calendario no encontrado: ${calendarId}`);

  const post = calendar.posts[postIndex] as ContentPost;
  if (!post) throw new Error(`Post ${postIndex} no encontrado`);

  if (!config.meta_token || !config.meta_page_id) {
    throw new Error("Marcos no tiene Facebook/Instagram conectado");
  }

  const accessToken = decrypt(config.meta_token);
  const publishedIds: string[] = [];

  for (const platform of post.platforms) {
    if (platform === "facebook") {
      const id = await publishToFacebook(
        config.meta_page_id,
        accessToken,
        `${post.caption}\n\n${post.hashtags.map((h) => `#${h}`).join(" ")}`
      );
      publishedIds.push(`fb:${id}`);
    }

    if (platform === "instagram" && config.meta_ig_id) {
      const id = await publishToInstagram(
        config.meta_ig_id,
        accessToken,
        `${post.caption}\n\n${post.hashtags.map((h) => `#${h}`).join(" ")}`
      );
      publishedIds.push(`ig:${id}`);
    }
  }

  // Actualizar el post en el array
  const updatedPosts = [...calendar.posts];
  updatedPosts[postIndex] = {
    ...post,
    published_at: new Date().toISOString(),
  };

  await supabase
    .from("content_calendar")
    .update({ posts: updatedPosts, status: "published", updated_at: new Date().toISOString() })
    .eq("id", calendarId);

  await supabase.from("activity_log").insert({
    business_id: businessId,
    agent_name: "marcos",
    action_type: "post_published",
    description: `Post publicado en ${post.platforms.join(", ")}`,
    metadata: { post_index: postIndex, published_ids: publishedIds },
    status: "completed",
  });
}

/**
 * Genera y envía el reporte semanal de Marcos.
 * n8n llama este método los viernes a las 5pm.
 */
export async function generateWeeklyReport(businessId: string): Promise<void> {
  const { business, config } = await getBusinessAndConfig(businessId);

  const supabase = createServiceClient();
  const weekOf = getMondayOfCurrentWeek().toISOString().split("T")[0];

  const { data: calendar } = await supabase
    .from("content_calendar")
    .select("*")
    .eq("business_id", businessId)
    .eq("week_of", weekOf)
    .maybeSingle();

  if (!calendar) {
    await sendText(
      business.phone_whatsapp,
      "📊 *Marcos* — No hubo posts programados esta semana."
    );
    return;
  }

  const publishedPosts = (calendar.posts as ContentPost[]).filter((p) => p.published_at);
  let totalReach = 0;
  let bestPost = "N/A";

  if (config.meta_token && config.meta_page_id && publishedPosts.length > 0) {
    const accessToken = decrypt(config.meta_token);
    // Obtener métricas del primer post como referencia
    const insights = await getFacebookPostInsights(
      config.meta_page_id,
      accessToken
    ).catch(() => ({ reach: 0, impressions: 0 }));
    totalReach = insights.reach;
    bestPost = publishedPosts[0]?.caption?.slice(0, 80) ?? "N/A";
  }

  const reportText = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 600,
    system: getMarcoSystemPrompt(business.name, business.type, business.tone),
    messages: [
      {
        role: "user",
        content: getMarcoWeeklyReportPrompt(
          business.name,
          publishedPosts.length,
          totalReach,
          bestPost
        ),
      },
    ],
  });

  const report =
    reportText.content[0].type === "text" ? reportText.content[0].text : "";

  await sendText(
    business.phone_whatsapp,
    `📊 *Marcos — Reporte semanal*\n\n${report}`
  );

  await supabase.from("activity_log").insert({
    business_id: businessId,
    agent_name: "marcos",
    action_type: "weekly_report",
    description: `Reporte semanal — ${publishedPosts.length} posts publicados`,
    status: "completed",
  });
}

/**
 * Obtiene el último pending_approval de Marcos para un negocio.
 */
export async function getLatestPendingCalendar(businessId: string) {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("content_calendar")
    .select("*")
    .eq("business_id", businessId)
    .eq("status", "pending")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data;
}

/**
 * Aprueba el calendario pendiente — Marcos publicará en los horarios programados.
 */
export async function approveCalendar(businessId: string): Promise<void> {
  const supabase = createServiceClient();
  const { data: business } = await supabase
    .from("businesses")
    .select("phone_whatsapp, name")
    .eq("id", businessId)
    .single();

  const calendar = await getLatestPendingCalendar(businessId);
  if (!calendar) return;

  await supabase
    .from("content_calendar")
    .update({ status: "approved", updated_at: new Date().toISOString() })
    .eq("id", calendar.id);

  await supabase
    .from("activity_log")
    .update({ status: "completed", approved_at: new Date().toISOString() })
    .eq("business_id", businessId)
    .eq("agent_name", "marcos")
    .eq("action_type", "post_proposal")
    .eq("status", "pending_approval");

  if (business) {
    await sendText(
      business.phone_whatsapp,
      "✅ *Marcos* — ¡Calendario aprobado! Los posts se publicarán en los horarios programados."
    );
  }
}
