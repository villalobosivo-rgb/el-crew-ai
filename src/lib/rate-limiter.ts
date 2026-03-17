import { createServiceClient } from "./supabase/service";

/**
 * Verifica si Carmen puede procesar más emails hoy (máximo 50).
 */
export async function canCarmenProcessEmail(businessId: string): Promise<boolean> {
  const supabase = createServiceClient();
  const since = new Date();
  since.setHours(0, 0, 0, 0);

  const { count } = await supabase
    .from("activity_log")
    .select("id", { count: "exact", head: true })
    .eq("business_id", businessId)
    .eq("agent_name", "carmen")
    .like("action_type", "email%")
    .gte("created_at", since.toISOString());

  return (count ?? 0) < 50;
}

/**
 * Verifica si Marcos puede publicar más posts esta semana (máximo 7).
 */
export async function canMarcosPublish(businessId: string): Promise<boolean> {
  const supabase = createServiceClient();

  // Inicio de la semana actual (lunes)
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const weekStart = new Date(now.setDate(diff));
  weekStart.setHours(0, 0, 0, 0);

  const { count } = await supabase
    .from("activity_log")
    .select("id", { count: "exact", head: true })
    .eq("business_id", businessId)
    .eq("agent_name", "marcos")
    .eq("action_type", "post_published")
    .gte("created_at", weekStart.toISOString());

  return (count ?? 0) < 7;
}
