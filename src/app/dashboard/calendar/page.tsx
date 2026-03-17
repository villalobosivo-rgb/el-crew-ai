import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Instagram, Facebook, Calendar } from "lucide-react";
import type { ContentCalendar, ContentPost } from "@/types";

const statusLabel: Record<string, string> = {
  pending: "Pendiente",
  approved: "Aprobado",
  published: "Publicado",
};

const statusVariant: Record<string, "pending" | "approved" | "published"> = {
  pending: "pending",
  approved: "approved",
  published: "published",
};

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("es-CR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function CalendarPage() {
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

  const { data: calendars } = await supabase
    .from("content_calendar")
    .select("*")
    .eq("business_id", business.id)
    .order("week_of", { ascending: false })
    .limit(4);

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Calendario de Marcos</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Posts propuestos, aprobados y publicados por Marcos.
        </p>
      </div>

      {!calendars?.length ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="mx-auto h-8 w-8 text-muted-foreground mb-3" />
            <p className="text-sm font-medium">No hay calendarios todavía</p>
            <p className="text-xs text-muted-foreground mt-1">
              Marcos propone un calendario cada lunes a las 9am por WhatsApp.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {(calendars as ContentCalendar[]).map((cal) => (
            <div key={cal.id}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                  Semana del{" "}
                  {new Date(cal.week_of).toLocaleDateString("es-CR", {
                    day: "numeric",
                    month: "long",
                  })}
                </h2>
                <Badge variant={statusVariant[cal.status] ?? "secondary"}>
                  {statusLabel[cal.status] ?? cal.status}
                </Badge>
              </div>

              <div className="space-y-4">
                {(cal.posts as ContentPost[]).map((post, i) => (
                  <Card key={i}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <CardTitle className="text-sm">
                            Post {i + 1} — {formatDate(post.scheduled_at)}
                          </CardTitle>
                          <div className="flex items-center gap-1.5 mt-1.5">
                            {post.platforms.includes("instagram") && (
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Instagram className="h-3 w-3" /> Instagram
                              </span>
                            )}
                            {post.platforms.includes("facebook") && (
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Facebook className="h-3 w-3" /> Facebook
                              </span>
                            )}
                          </div>
                        </div>
                        <Badge
                          variant={post.published_at ? "published" : cal.status === "approved" ? "approved" : "pending"}
                        >
                          {post.published_at ? "Publicado" : cal.status === "approved" ? "Aprobado" : "Pendiente"}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm whitespace-pre-wrap">{post.caption}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {post.hashtags.slice(0, 8).map((tag) => (
                          <span
                            key={tag}
                            className="text-xs text-primary/70 bg-primary/5 rounded px-1.5 py-0.5"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                      {post.image_suggestion && (
                        <p className="text-xs text-muted-foreground border-t border-border pt-2 mt-2">
                          📷 Imagen sugerida: {post.image_suggestion}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
