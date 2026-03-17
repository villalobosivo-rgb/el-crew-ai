import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mail, Instagram, Calendar, CheckCircle, Clock, AlertCircle, Activity } from "lucide-react";
import type { ActivityLog } from "@/types";

const actionLabels: Record<string, string> = {
  daily_summary: "Resumen diario enviado",
  email_draft: "Borrador de email",
  email_sent: "Email enviado",
  post_proposal: "Propuesta de calendario",
  post_published: "Post publicado",
  weekly_report: "Reporte semanal",
  trial_reminder: "Recordatorio de prueba",
};

const actionIcons: Record<string, React.ElementType> = {
  daily_summary: Mail,
  email_draft: Mail,
  email_sent: Mail,
  post_proposal: Instagram,
  post_published: Instagram,
  weekly_report: Calendar,
};

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("es-CR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ agent?: string }>;
}) {
  const { agent } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!business) redirect("/dashboard");

  let query = supabase
    .from("activity_log")
    .select("*")
    .eq("business_id", business.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (agent === "carmen" || agent === "marcos") {
    query = query.eq("agent_name", agent);
  }

  const { data: logs } = await query;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Actividad</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Todo lo que hicieron Carmen y Marcos.
        </p>
      </div>

      {/* Filtros */}
      <div className="flex items-center gap-2">
        {[
          { value: undefined, label: "Todos" },
          { value: "carmen", label: "Carmen" },
          { value: "marcos", label: "Marcos" },
        ].map((filter) => (
          <a
            key={filter.label}
            href={filter.value ? `/dashboard/activity?agent=${filter.value}` : "/dashboard/activity"}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              agent === filter.value || (!agent && !filter.value)
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            {filter.label}
          </a>
        ))}
      </div>

      {!logs?.length ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Activity className="mx-auto h-8 w-8 text-muted-foreground mb-3" />
            <p className="text-sm font-medium">Sin actividad todavía</p>
            <p className="text-xs text-muted-foreground mt-1">
              Cuando Carmen y Marcos empiecen a trabajar, todo aparece acá.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {(logs as ActivityLog[]).map((log) => {
            const Icon = actionIcons[log.action_type] ?? Activity;
            return (
              <Card key={log.id} className="hover:border-border/60 transition-colors">
                <CardContent className="py-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 rounded-md bg-secondary p-2">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium capitalize">
                          {log.agent_name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {actionLabels[log.action_type] ?? log.action_type}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {log.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={log.status} />
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDate(log.created_at)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "completed")
    return (
      <span className="flex items-center gap-1 text-xs text-emerald-500">
        <CheckCircle className="h-3 w-3" /> Listo
      </span>
    );
  if (status === "pending_approval")
    return (
      <span className="flex items-center gap-1 text-xs text-yellow-500">
        <Clock className="h-3 w-3" /> Pendiente
      </span>
    );
  return (
    <span className="flex items-center gap-1 text-xs text-red-500">
      <AlertCircle className="h-3 w-3" /> Error
    </span>
  );
}
