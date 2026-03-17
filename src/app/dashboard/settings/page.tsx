"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import type { Business, AgentConfig } from "@/types";

export default function SettingsPage() {
  const supabase = createClient();
  const router = useRouter();
  const [business, setBusiness] = useState<Business | null>(null);
  const [carmen, setCarmen] = useState<AgentConfig | null>(null);
  const [summaryTime, setSummaryTime] = useState("07:30");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: biz } = await supabase
        .from("businesses")
        .select("*")
        .eq("owner_id", user.id)
        .maybeSingle();

      if (biz) {
        setBusiness(biz as Business);

        const { data: cfg } = await supabase
          .from("agent_configs")
          .select("*")
          .eq("business_id", biz.id)
          .eq("agent_name", "carmen")
          .maybeSingle();

        if (cfg) {
          setCarmen(cfg as AgentConfig);
          setSummaryTime(cfg.daily_summary_time ?? "07:30");
        }
      }
    }
    load();
  }, []);

  async function saveSummaryTime() {
    if (!carmen) return;
    setSaving(true);
    await supabase
      .from("agent_configs")
      .update({ daily_summary_time: summaryTime, updated_at: new Date().toISOString() })
      .eq("id", carmen.id);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
    setSaving(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  async function disconnectGmail() {
    if (!carmen) return;
    await supabase
      .from("agent_configs")
      .update({ gmail_token: null, gmail_email: null, is_active: false })
      .eq("id", carmen.id);
    window.location.reload();
  }

  const statusLabels: Record<string, string> = {
    trial: "Período de prueba",
    active: "Activa",
    paused: "Pausada",
    cancelled: "Cancelada",
  };

  const statusVariants: Record<string, "success" | "warning" | "secondary"> = {
    trial: "warning",
    active: "success",
    paused: "secondary",
    cancelled: "secondary",
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Configuración</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Administrá tu suscripción e integraciones.
        </p>
      </div>

      {/* Suscripción */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Suscripción</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {business && (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{business.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {business.status === "trial" && business.trial_ends_at
                      ? `Prueba hasta el ${new Date(business.trial_ends_at).toLocaleDateString("es-CR")}`
                      : statusLabels[business.status]}
                  </p>
                </div>
                <Badge variant={statusVariants[business.status] ?? "secondary"}>
                  {statusLabels[business.status] ?? business.status}
                </Badge>
              </div>
              {business.status !== "active" && (
                <a
                  href="/dashboard/settings"
                  className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Activar suscripción en Onvo Pay
                </a>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Horario de Carmen */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Horario de Carmen</CardTitle>
          <CardDescription>
            ¿A qué hora querés recibir el resumen diario de emails?
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-end gap-3">
            <div className="space-y-2">
              <Label htmlFor="summaryTime">Hora del resumen diario</Label>
              <Input
                id="summaryTime"
                type="time"
                value={summaryTime}
                onChange={(e) => setSummaryTime(e.target.value)}
                className="w-32"
              />
            </div>
            <Button size="sm" onClick={saveSummaryTime} disabled={saving}>
              {saving ? "Guardando..." : saved ? "¡Guardado!" : "Guardar"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            El resumen se envía de lunes a viernes al número de WhatsApp de tu negocio.
          </p>
        </CardContent>
      </Card>

      {/* WhatsApp */}
      {business && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">WhatsApp del negocio</CardTitle>
            <CardDescription>
              Acá es donde Carmen y Marcos te envían mensajes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-mono bg-secondary rounded px-3 py-2 w-fit">
              {business.phone_whatsapp}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Para cambiar el número, escribí al WhatsApp de los agentes desde el nuevo número.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Integraciones */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Integraciones activas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <div>
              <p className="text-sm font-medium">Gmail</p>
              {carmen?.gmail_email && (
                <p className="text-xs text-muted-foreground">{carmen.gmail_email}</p>
              )}
            </div>
            {carmen?.gmail_token ? (
              <Button
                size="sm"
                variant="outline"
                onClick={disconnectGmail}
              >
                Desconectar
              </Button>
            ) : (
              <a href="/api/auth/google">
                <Button size="sm" variant="outline">Conectar</Button>
              </a>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Cerrar sesión */}
      <Card>
        <CardContent className="pt-6">
          <Button
            variant="outline"
            className="w-full text-muted-foreground border-border hover:text-foreground"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Cerrar sesión
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
