"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const BUSINESS_TYPES = [
  { value: "restaurante", label: "🍽️ Restaurante / Cafetería" },
  { value: "salon", label: "💅 Salón / Spa / Estética" },
  { value: "tienda", label: "🛍️ Tienda / Comercio" },
  { value: "clinica", label: "🏥 Clínica / Consultorio" },
  { value: "inmobiliaria", label: "🏠 Inmobiliaria / Bienes Raíces" },
  { value: "otro", label: "✨ Otro tipo de negocio" },
];

const TONES = [
  { value: "profesional", label: "👔 Profesional", desc: "Formal, confiable, preciso" },
  { value: "casual", label: "😊 Casual", desc: "Cercano, amigable, natural" },
  { value: "divertido", label: "🎉 Divertido", desc: "Energético, creativo, memorable" },
];

type Step = "welcome" | "name" | "type" | "tone" | "details" | "done";

const STEPS: Step[] = ["welcome", "name", "type", "tone", "details", "done"];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("welcome");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    type: "",
    tone: "",
    description: "",
    phone_whatsapp: "+506",
  });

  const stepIndex = STEPS.indexOf(step);
  const progress = (stepIndex / (STEPS.length - 1)) * 100;

  function next() {
    const idx = STEPS.indexOf(step);
    if (idx < STEPS.length - 1) setStep(STEPS[idx + 1]);
  }

  function back() {
    const idx = STEPS.indexOf(step);
    if (idx > 0) setStep(STEPS[idx - 1]);
  }

  async function createBusiness() {
    setSaving(true);
    setError("");
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No autenticado");

      const phone = form.phone_whatsapp.trim();

      // Verificar si ya existe un negocio creado por WhatsApp con este número
      // (owner_id IS NULL = creado vía onboarding de WhatsApp, aún sin dueño vinculado)
      const { data: existing } = await supabase
        .from("businesses")
        .select("id")
        .eq("phone_whatsapp", phone)
        .is("owner_id", null)
        .maybeSingle();

      if (existing) {
        // Vincular el negocio existente al usuario actual y actualizar datos
        const { error: linkErr } = await supabase
          .from("businesses")
          .update({
            owner_id: user.id,
            name: form.name.trim(),
            type: form.type,
            tone: form.tone,
            description: form.description.trim(),
            updated_at: new Date().toISOString(),
          })
          .eq("id", existing.id);

        if (linkErr) throw linkErr;
      } else {
        // Crear negocio nuevo
        const trialEndsAt = new Date();
        trialEndsAt.setDate(trialEndsAt.getDate() + 7);

        const { data: biz, error: bizErr } = await supabase
          .from("businesses")
          .insert({
            owner_id: user.id,
            name: form.name.trim(),
            type: form.type,
            tone: form.tone,
            description: form.description.trim(),
            phone_whatsapp: phone,
            status: "trial",
            trial_ends_at: trialEndsAt.toISOString(),
          })
          .select()
          .single();

        if (bizErr) throw bizErr;

        await supabase.from("agent_configs").insert([
          { business_id: biz.id, agent_name: "carmen", is_active: false },
          { business_id: biz.id, agent_name: "marcos", is_active: false },
        ]);
      }

      setStep("done");
    } catch (e) {
      setError("Hubo un problema. Intentá de nuevo.");
      console.error(e);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "#080C0A", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px", fontFamily: "var(--font-geist-sans), Arial, sans-serif" }}>
      {/* Progress bar */}
      {step !== "done" && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, height: "3px", background: "rgba(255,255,255,0.06)" }}>
          <div style={{ height: "100%", background: "linear-gradient(90deg, #1D9E75, #34D399)", width: `${progress}%`, transition: "width 0.4s ease" }} />
        </div>
      )}

      {/* Logo */}
      <div style={{ position: "fixed", top: "20px", left: "32px", fontSize: "16px", fontWeight: 800, color: "white" }}>
        el crew <span style={{ background: "linear-gradient(135deg,#1D9E75,#34D399)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>ai</span>
      </div>

      <div style={{ width: "100%", maxWidth: "520px" }}>

        {/* ── Welcome ─────────────────────────────────────────── */}
        {step === "welcome" && (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "64px", marginBottom: "24px" }}>👋</div>
            <h1 style={{ fontSize: "clamp(28px,5vw,40px)", fontWeight: 800, letterSpacing: "-0.03em", color: "white", marginBottom: "16px" }}>
              ¡Bienvenido a<br />
              <span style={{ background: "linear-gradient(135deg,#1D9E75,#34D399)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>el crew ai!</span>
            </h1>
            <p style={{ fontSize: "16px", color: "rgba(255,255,255,0.55)", lineHeight: 1.7, marginBottom: "40px" }}>
              En 2 minutos vamos a configurar tu equipo de IA.<br />
              Carmen y Marcos van a aprender todo sobre tu negocio.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "32px" }}>
              {[
                { icon: "✉️", text: "Carmen gestionará tus emails y agenda" },
                { icon: "📸", text: "Marcos publicará contenido en tus redes" },
                { icon: "💬", text: "Todo desde WhatsApp, sin complicaciones" },
              ].map((item) => (
                <div key={item.text} style={{ display: "flex", alignItems: "center", gap: "12px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "12px", padding: "14px 16px" }}>
                  <span style={{ fontSize: "20px" }}>{item.icon}</span>
                  <span style={{ fontSize: "14px", color: "rgba(255,255,255,0.70)" }}>{item.text}</span>
                </div>
              ))}
            </div>
            <PrimaryButton onClick={next}>Empezar →</PrimaryButton>
          </div>
        )}

        {/* ── Name ────────────────────────────────────────────── */}
        {step === "name" && (
          <div>
            <StepLabel>Paso 1 de 4</StepLabel>
            <h2 style={headingStyle}>¿Cómo se llama<br />tu negocio?</h2>
            <p style={subStyle}>Este nombre lo van a usar Carmen y Marcos para representarte.</p>
            <input
              autoFocus
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ej: Restaurante La Tica, Salón Bella..."
              onKeyDown={(e) => e.key === "Enter" && form.name.trim() && next()}
              style={inputStyle}
            />
            <NavButtons
              onBack={back}
              onNext={next}
              nextDisabled={!form.name.trim()}
            />
          </div>
        )}

        {/* ── Type ────────────────────────────────────────────── */}
        {step === "type" && (
          <div>
            <StepLabel>Paso 2 de 4</StepLabel>
            <h2 style={headingStyle}>¿Qué tipo de<br />negocio tenés?</h2>
            <p style={subStyle}>Esto ayuda a los agentes a entender tu contexto.</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", margin: "24px 0" }}>
              {BUSINESS_TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setForm({ ...form, type: t.value })}
                  style={{
                    padding: "16px 12px",
                    borderRadius: "12px",
                    border: `1px solid ${form.type === t.value ? "rgba(29,158,117,0.50)" : "rgba(255,255,255,0.08)"}`,
                    background: form.type === t.value ? "rgba(29,158,117,0.12)" : "rgba(255,255,255,0.03)",
                    color: form.type === t.value ? "#34D399" : "rgba(255,255,255,0.70)",
                    fontSize: "13px",
                    fontWeight: form.type === t.value ? 600 : 400,
                    cursor: "pointer",
                    textAlign: "center",
                    transition: "all 0.15s",
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <NavButtons onBack={back} onNext={next} nextDisabled={!form.type} />
          </div>
        )}

        {/* ── Tone ────────────────────────────────────────────── */}
        {step === "tone" && (
          <div>
            <StepLabel>Paso 3 de 4</StepLabel>
            <h2 style={headingStyle}>¿Con qué tono<br />habla tu negocio?</h2>
            <p style={subStyle}>Carmen y Marcos van a comunicarse con tus clientes usando este estilo.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", margin: "24px 0" }}>
              {TONES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setForm({ ...form, tone: t.value })}
                  style={{
                    padding: "18px 20px",
                    borderRadius: "12px",
                    border: `1px solid ${form.tone === t.value ? "rgba(29,158,117,0.50)" : "rgba(255,255,255,0.08)"}`,
                    background: form.tone === t.value ? "rgba(29,158,117,0.12)" : "rgba(255,255,255,0.03)",
                    cursor: "pointer",
                    textAlign: "left",
                    display: "flex",
                    alignItems: "center",
                    gap: "16px",
                    transition: "all 0.15s",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "15px", fontWeight: 600, color: form.tone === t.value ? "#34D399" : "rgba(255,255,255,0.85)", marginBottom: "2px" }}>{t.label}</div>
                    <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.40)" }}>{t.desc}</div>
                  </div>
                  {form.tone === t.value && (
                    <div style={{ marginLeft: "auto", width: "20px", height: "20px", borderRadius: "9999px", background: "#1D9E75", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", color: "white", flexShrink: 0 }}>✓</div>
                  )}
                </button>
              ))}
            </div>
            <NavButtons onBack={back} onNext={next} nextDisabled={!form.tone} />
          </div>
        )}

        {/* ── Details ─────────────────────────────────────────── */}
        {step === "details" && (
          <div>
            <StepLabel>Paso 4 de 4</StepLabel>
            <h2 style={headingStyle}>Un poco más<br />sobre tu negocio</h2>
            <p style={subStyle}>Esta info ayuda a los agentes a representarte mejor.</p>

            <div style={{ display: "flex", flexDirection: "column", gap: "16px", margin: "24px 0" }}>
              <div>
                <label style={labelStyle}>¿A qué se dedica tu negocio?</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Ej: Somos una inmobiliaria especializada en propiedades residenciales en el Gran Área Metropolitana..."
                  rows={3}
                  style={{ ...inputStyle, resize: "vertical" }}
                />
              </div>
              <div>
                <label style={labelStyle}>Tu número de WhatsApp</label>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)", marginBottom: "8px" }}>Carmen y Marcos te van a escribir a este número</p>
                <input
                  type="tel"
                  value={form.phone_whatsapp}
                  onChange={(e) => setForm({ ...form, phone_whatsapp: e.target.value })}
                  placeholder="+50688887777"
                  style={inputStyle}
                />
              </div>
            </div>

            {error && (
              <div style={{ background: "rgba(239,68,68,0.10)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: "10px", padding: "12px 16px", fontSize: "13px", color: "#F87171", marginBottom: "16px" }}>
                {error}
              </div>
            )}

            <NavButtons
              onBack={back}
              onNext={createBusiness}
              nextLabel={saving ? "Creando tu equipo..." : "¡Crear mi equipo! 🚀"}
              nextDisabled={!form.description.trim() || form.phone_whatsapp.length < 8 || saving}
            />
          </div>
        )}

        {/* ── Done ────────────────────────────────────────────── */}
        {step === "done" && (
          <div style={{ textAlign: "center" }}>
            <div style={{ position: "relative", display: "inline-block", marginBottom: "32px" }}>
              <div style={{ position: "absolute", inset: "-20px", background: "radial-gradient(ellipse, rgba(29,158,117,0.30) 0%, transparent 70%)", filter: "blur(20px)" }} />
              <div style={{ position: "relative", fontSize: "80px" }}>🎉</div>
            </div>
            <h2 style={{ fontSize: "clamp(28px,5vw,40px)", fontWeight: 800, letterSpacing: "-0.03em", color: "white", marginBottom: "16px" }}>
              ¡Tu equipo está listo!
            </h2>
            <p style={{ fontSize: "16px", color: "rgba(255,255,255,0.55)", lineHeight: 1.7, marginBottom: "32px" }}>
              <strong style={{ color: "white" }}>{form.name}</strong> ya tiene a Carmen y Marcos listos para trabajar. El próximo paso es conectar Gmail y tus redes sociales.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "32px" }}>
              {[
                { icon: "👩‍💼", text: "Carmen — conectar Gmail para gestionar emails", done: false },
                { icon: "🎨", text: "Marcos — conectar Facebook para publicar contenido", done: false },
              ].map((item) => (
                <div key={item.text} style={{ display: "flex", alignItems: "center", gap: "12px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "12px", padding: "14px 16px" }}>
                  <span style={{ fontSize: "18px" }}>{item.icon}</span>
                  <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.60)" }}>{item.text}</span>
                  <span style={{ marginLeft: "auto", fontSize: "11px", color: "rgba(255,255,255,0.30)", border: "1px solid rgba(255,255,255,0.10)", borderRadius: "6px", padding: "2px 8px" }}>Pendiente</span>
                </div>
              ))}
            </div>
            <PrimaryButton onClick={() => router.push("/dashboard/business")}>
              Conectar integraciones →
            </PrimaryButton>
            <button
              onClick={() => router.push("/dashboard")}
              style={{ display: "block", width: "100%", marginTop: "12px", padding: "14px", background: "none", border: "none", cursor: "pointer", fontSize: "14px", color: "rgba(255,255,255,0.35)" }}
            >
              Hacerlo después
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Shared styles ──────────────────────────────────────────── */
const headingStyle: React.CSSProperties = {
  fontSize: "clamp(26px,5vw,38px)",
  fontWeight: 800,
  letterSpacing: "-0.03em",
  color: "white",
  lineHeight: 1.15,
  marginBottom: "12px",
};

const subStyle: React.CSSProperties = {
  fontSize: "15px",
  color: "rgba(255,255,255,0.45)",
  lineHeight: 1.6,
  marginBottom: "0",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.10)",
  borderRadius: "12px",
  padding: "14px 16px",
  fontSize: "15px",
  color: "white",
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "inherit",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "13px",
  fontWeight: 600,
  color: "rgba(255,255,255,0.60)",
  marginBottom: "8px",
  letterSpacing: "0.02em",
};

function StepLabel({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ fontSize: "12px", fontWeight: 700, color: "#1D9E75", letterSpacing: "0.10em", textTransform: "uppercase", marginBottom: "16px" }}>
      {children}
    </p>
  );
}

function PrimaryButton({ onClick, children, disabled }: { onClick: () => void; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: "100%",
        padding: "16px",
        borderRadius: "14px",
        background: disabled ? "rgba(255,255,255,0.08)" : "linear-gradient(135deg,#1D9E75,#059669)",
        color: disabled ? "rgba(255,255,255,0.30)" : "white",
        fontSize: "16px",
        fontWeight: 700,
        border: "none",
        cursor: disabled ? "not-allowed" : "pointer",
        boxShadow: disabled ? "none" : "0 0 32px rgba(29,158,117,0.30)",
        transition: "all 0.2s",
      }}
    >
      {children}
    </button>
  );
}

function NavButtons({
  onBack,
  onNext,
  nextDisabled,
  nextLabel = "Continuar →",
}: {
  onBack: () => void;
  onNext: () => void;
  nextDisabled?: boolean;
  nextLabel?: string;
}) {
  return (
    <div style={{ display: "flex", gap: "10px", marginTop: "24px" }}>
      <button
        onClick={onBack}
        style={{ padding: "14px 20px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.10)", background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.55)", fontSize: "14px", cursor: "pointer", flexShrink: 0 }}
      >
        ← Atrás
      </button>
      <PrimaryButton onClick={onNext} disabled={nextDisabled}>
        {nextLabel}
      </PrimaryButton>
    </div>
  );
}
