"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSearchParams } from "next/navigation";
import type { Business, AgentConfig } from "@/types";

export default function BusinessPage() {
  const searchParams = useSearchParams();
  const gmailStatus = searchParams.get("gmail");

  const [loading, setLoading] = useState(true);
  const [business, setBusiness] = useState<Business | null>(null);
  const [configs, setConfigs] = useState<AgentConfig[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    products_info: "",
    keywords: "",
  });

  useEffect(() => {
    const supabase = createClient();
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
        setForm({
          name: biz.name,
          description: biz.description ?? "",
          products_info: biz.products_info ?? "",
          keywords: (biz.keywords ?? []).join(", "),
        });

        const { data: cfgs } = await supabase
          .from("agent_configs")
          .select("*")
          .eq("business_id", biz.id);
        setConfigs((cfgs as AgentConfig[]) ?? []);
      }
      setLoading(false);
    }
    load();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!business) return;
    setSaving(true);

    const supabase = createClient();
    await supabase
      .from("businesses")
      .update({
        name: form.name,
        description: form.description,
        products_info: form.products_info,
        keywords: form.keywords.split(",").map((k) => k.trim()).filter(Boolean),
        updated_at: new Date().toISOString(),
      })
      .eq("id", business.id);

    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
    setSaving(false);
  }

  const carmen = configs.find((c) => c.agent_name === "carmen");
  const marcos = configs.find((c) => c.agent_name === "marcos");

  if (loading) {
    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <div className="h-8 w-48 rounded-lg bg-secondary/50 animate-pulse" />
        <div className="h-64 rounded-lg bg-secondary/30 animate-pulse" />
        <div className="h-40 rounded-lg bg-secondary/30 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Mi Negocio</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Información que Carmen y Marcos usan para representar tu negocio.
        </p>
      </div>

      {gmailStatus === "connected" && (
        <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-primary">
          ¡Gmail conectado exitosamente! Carmen ya puede revisar tus emails.
        </div>
      )}
      {gmailStatus === "error" && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-red-400">
          Hubo un problema conectando Gmail. Intentá de nuevo.
        </div>
      )}

      {/* Perfil del negocio */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Perfil del negocio</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre del negocio</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Descripción</Label>
              <Textarea
                id="description"
                rows={3}
                placeholder="¿Qué hace tu negocio? ¿Quiénes son tus clientes?"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="products_info">Productos y servicios</Label>
              <Textarea
                id="products_info"
                rows={3}
                placeholder="Describí tus productos o servicios principales..."
                value={form.products_info}
                onChange={(e) => setForm({ ...form, products_info: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="keywords">Keywords (separadas por comas)</Label>
              <Input
                id="keywords"
                placeholder="ej: delivery, comida tica, restaurante san josé"
                value={form.keywords}
                onChange={(e) => setForm({ ...form, keywords: e.target.value })}
              />
            </div>
            <Button type="submit" disabled={saving || !business}>
              {saving ? "Guardando..." : saved ? "¡Guardado!" : "Guardar cambios"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Integraciones */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Integraciones</CardTitle>
          <CardDescription>Conectá las cuentas para activar los agentes</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <IntegrationRow
            name="Gmail + Google Calendar"
            description="Necesario para que Carmen gestione tus emails y agenda"
            connected={!!carmen?.gmail_token}
            connectedEmail={carmen?.gmail_email}
            connectHref="/api/auth/google"
            connectLabel="Conectar Gmail"
          />
          <IntegrationRow
            name="Facebook + Instagram"
            description="Necesario para que Marcos publique en tus redes sociales"
            connected={!!marcos?.meta_token}
            connectHref="/dashboard/settings"
            connectLabel="Ver instrucciones"
          />
        </CardContent>
      </Card>

      {/* Enseñarle a Carmen */}
      <TeachAgent
        name="Carmen"
        description="Información sobre cómo manejar tus emails: frases a evitar, clientes VIP, respuestas frecuentes."
        placeholder="Ej: Siempre contestar emails de @proveedor.com el mismo día. Los clientes VIP son: Juan Pérez, María González..."
        businessId={business?.id}
        agentName="carmen"
      />

      {/* Enseñarle a Marcos */}
      <TeachAgent
        name="Marcos"
        description="Guía de contenido: qué productos destacar, eventos próximos, lo que NO publicar."
        placeholder="Ej: En diciembre destacar el menú navideño. No publicar fotos de la cocina. Los viernes siempre hacer un post de fin de semana..."
        businessId={business?.id}
        agentName="marcos"
      />
    </div>
  );
}

function IntegrationRow({
  name,
  description,
  connected,
  connectedEmail,
  connectHref,
  connectLabel,
}: {
  name: string;
  description: string;
  connected: boolean;
  connectedEmail?: string | null;
  connectHref: string;
  connectLabel: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-border p-4">
      <div className="space-y-0.5 flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-medium">{name}</p>
          <Badge variant={connected ? "success" : "secondary"}>
            {connected ? "Conectado" : "Sin conectar"}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">{description}</p>
        {connected && connectedEmail && (
          <p className="text-xs text-primary">{connectedEmail}</p>
        )}
      </div>
      {!connected && (
        <a href={connectHref} className="shrink-0">
          <Button size="sm" variant="outline">
            {connectLabel}
          </Button>
        </a>
      )}
    </div>
  );
}

function TeachAgent({
  name,
  description,
  placeholder,
  businessId,
  agentName,
}: {
  name: string;
  description: string;
  placeholder: string;
  businessId?: string;
  agentName: "carmen" | "marcos";
}) {
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function saveNote() {
    if (!note.trim() || !businessId) return;
    setSaving(true);

    const supabase = createClient();
    await supabase.from("agent_memory").insert({
      business_id: businessId,
      agent_name: agentName,
      content: note.trim(),
      metadata: { source: "dashboard", added_at: new Date().toISOString() },
    });

    setNote("");
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
    setSaving(false);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Enseñarle a {name}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Textarea
          rows={3}
          placeholder={placeholder}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <Button size="sm" onClick={saveNote} disabled={saving || !note.trim() || !businessId}>
          {saving ? "Guardando..." : saved ? "¡Nota guardada!" : "Agregar nota"}
        </Button>
      </CardContent>
    </Card>
  );
}
