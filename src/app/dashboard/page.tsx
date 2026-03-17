import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SubscriptionBanner } from "@/components/SubscriptionBanner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mail, Instagram, Calendar, CheckCircle, Clock, AlertCircle } from "lucide-react";
import type { ActivityLog, ContentCalendar, ContentPost } from "@/types";

const actionIcons: Record<string, React.ElementType> = {
  daily_summary: Mail,
  email_draft: Mail,
  email_sent: Mail,
  post_proposal: Instagram,
  post_published: Instagram,
  weekly_report: Calendar,
};

function formatRelativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `hace ${hours}h`;
  return `hace ${Math.floor(hours / 24)} días`;
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: business } = await supabase
    .from("businesses")
    .select("*")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!business) {
    redirect("/dashboard/onboarding");
  }

  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const [{ data: activities }, { data: calendars }, { data: configs }] =
    await Promise.all([
      supabase
        .from("activity_log")
        .select("*")
        .eq("business_id", business.id)
        .gte("created_at", since24h)
        .order("created_at", { ascending: false })
        .limit(10),
      supabase
        .from("content_calendar")
        .select("*")
        .eq("business_id", business.id)
        .eq("status", "approved")
        .order("week_of", { ascending: false })
        .limit(1),
      supabase
        .from("agent_configs")
        .select("agent_name, is_active")
        .eq("business_id", business.id),
    ]);

  const carmen = configs?.find((c) => c.agent_name === "carmen");
  const marcos = configs?.find((c) => c.agent_name === "marcos");

  const upcomingPosts = (calendars ?? []).flatMap((cal: ContentCalendar) =>
    (cal.posts as ContentPost[])
      .filter((p) => !p.published_at && new Date(p.scheduled_at) > new Date())
      .slice(0, 3)
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">¡Hola!</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Acá está el resumen de las últimas 24 horas.
        </p>
      </div>

      <SubscriptionBanner
        status={business.status}
        trialEndsAt={business.trial_ends_at}
      />

      {/* Estado de agentes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <AgentCard
          name="Carmen"
          role="Asistente ejecutiva"
          active={carmen?.is_active ?? false}
          setupHref="/dashboard/business"
          setupText="Conectar Gmail"
        />
        <AgentCard
          name="Marcos"
          role="Community Director"
          active={marcos?.is_active ?? false}
          setupHref="/dashboard/business"
          setupText="Conectar Facebook"
        />
      </div>

      {/* Actividad reciente */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Actividad reciente</CardTitle>
        </CardHeader>
        <CardContent>
          {!activities?.length ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No hubo actividad en las últimas 24 horas.
            </p>
          ) : (
            <div className="space-y-3">
              {(activities as ActivityLog[]).map((log) => {
                const Icon = actionIcons[log.action_type] ?? CheckCircle;
                return (
                  <div
                    key={log.id}
                    className="flex items-start gap-3 rounded-lg p-3 hover:bg-secondary/50 transition-colors"
                  >
                    <div className="mt-0.5 rounded-md bg-secondary p-1.5">
                      <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium capitalize">
                        {log.agent_name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {log.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusIcon status={log.status} />
                      <span className="text-xs text-muted-foreground">
                        {formatRelativeTime(log.created_at)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Próximas publicaciones */}
      {upcomingPosts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Próximas publicaciones</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingPosts.map((post, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 rounded-lg p-3 bg-secondary/30"
                >
                  <div className="mt-0.5 rounded-md bg-secondary p-1.5">
                    <Instagram className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground">
                      {new Date(post.scheduled_at).toLocaleDateString("es-CR", {
                        weekday: "long",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    <p className="text-sm truncate mt-0.5">{post.caption}</p>
                  </div>
                  <Badge variant="approved">Aprobado</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function AgentCard({
  name,
  role,
  active,
  setupHref,
  setupText,
}: {
  name: string;
  role: string;
  active: boolean;
  setupHref: string;
  setupText: string;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-semibold">{name}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{role}</p>
          </div>
          <Badge variant={active ? "success" : "secondary"}>
            {active ? "Activo" : "Inactivo"}
          </Badge>
        </div>
        {!active && (
          <a
            href={setupHref}
            className="mt-3 inline-flex items-center text-xs text-primary hover:underline"
          >
            {setupText} →
          </a>
        )}
      </CardContent>
    </Card>
  );
}

function StatusIcon({ status }: { status: string }) {
  if (status === "completed")
    return <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />;
  if (status === "pending_approval")
    return <Clock className="h-3.5 w-3.5 text-yellow-500" />;
  return <AlertCircle className="h-3.5 w-3.5 text-red-500" />;
}
