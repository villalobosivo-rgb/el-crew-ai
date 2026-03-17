"use client";

import { useState } from "react";
import Link from "next/link";

const carmenChat = [
  { from: "carmen", time: "7:31 AM", text: "Buenos días, Andrés 👋 Aquí tu resumen de hoy:" },
  { from: "carmen", time: "7:31 AM", text: "📧 Emails importantes (3)\n• Luis Torres — cotización lote Escazú, pendiente\n• Banco Nacional — reunión mañana 10am ✓\n• Cliente nuevo — referido de María Jiménez\n\n📅 Agenda hoy\n• 2:00pm — Reunión equipo ventas\n• 4:30pm — Llamada proveedor" },
  { from: "carmen", time: "7:32 AM", text: "¿Le respondo a Luis Torres? Tengo lista una propuesta." },
  { from: "owner", time: "7:35 AM", text: "sí dale" },
  { from: "carmen", time: "7:35 AM", text: "📝 Borrador:\n\n\"Estimado Luis, gracias por su interés. ¿Podría indicarnos el metraje y uso proyectado? Así le preparamos una propuesta personalizada.\"\n\n¿Lo envío o cambiamos algo?" },
  { from: "owner", time: "7:36 AM", text: "OK" },
  { from: "carmen", time: "7:36 AM", text: "✅ Enviado. Le aviso cuando responda." },
];

const marcosChat = [
  { from: "marcos", time: "Lun 8:02 AM", text: "¡Buenas! 🎨 Armé el calendario de esta semana:" },
  { from: "marcos", time: "Lun 8:02 AM", text: "📅 Mar 10am — IG + FB\n\"El m² en Escazú creció 12% este año. ¿Por qué ahora es el mejor momento? 🏡\"\n#BienesRaícesCR #InversiónCR\n\n📅 Jue 6pm — Instagram\n\"Cada llave tiene una historia. Así fue esta entrega en Santa Ana 🗝️\"\n\n📅 Vie 12pm — Facebook\n\"3 cosas que verificar ANTES de comprar propiedad en CR 📋\"" },
  { from: "marcos", time: "Lun 8:03 AM", text: "¿Lo apruebo o ajustamos algo?" },
  { from: "owner", time: "Lun 9:15 AM", text: "perfecto, aprobado" },
  { from: "marcos", time: "Lun 9:15 AM", text: "🚀 Listo. Publico automáticamente y te aviso cuando salga cada uno." },
  { from: "marcos", time: "Mar 10:01 AM", text: "✅ Post publicado en IG y FB. Ya tiene 14 likes y 3 comentarios. ¡Va bien!" },
];

const activityFeed = [
  { agent: "Carmen", action: "Envió respuesta a Luis Torres", time: "hace 2h", icon: "✉️", teal: true },
  { agent: "Marcos", action: "Publicó post en Instagram y Facebook", time: "hace 3h", icon: "📸", teal: false },
  { agent: "Carmen", action: "Resumen diario enviado", time: "hace 5h", icon: "📋", teal: true },
  { agent: "Marcos", action: "Propuso calendario semanal", time: "ayer", icon: "🗓️", teal: false },
  { agent: "Carmen", action: "Agendó reunión con Banco Nacional", time: "ayer", icon: "📅", teal: true },
];

const faqs = [
  { q: "¿Necesito saber de tecnología?", a: "Para nada. Todo pasa por WhatsApp. Carmen y Marcos te escriben, vos respondés con texto simple, y ellos hacen el resto. Sin apps nuevas, sin cursos." },
  { q: "¿Es seguro conectar mi Gmail y redes?", a: "Sí. Las credenciales se cifran con AES-256 antes de guardarse. Nunca almacenamos contraseñas en texto plano. Podés desconectar cualquier integración en segundos desde el dashboard." },
  { q: "¿Qué pasa si Carmen comete un error?", a: "Carmen siempre muestra el borrador antes de enviarlo. Aprobás con 'OK' o pedís cambios. Nada sale sin tu visto bueno. Vos tenés el control." },
  { q: "¿Puedo cancelar cuando quiera?", a: "Sí, sin penalizaciones. Tus datos se mantienen 30 días por si querés volver." },
];

export default function LandingPage() {
  const [activeChat, setActiveChat] = useState<"carmen" | "marcos">("carmen");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const messages = activeChat === "carmen" ? carmenChat : marcosChat;

  return (
    <div style={{ minHeight: "100vh", background: "#080C0A", color: "#F0F4F2", fontFamily: "var(--font-geist-sans), Arial, sans-serif", overflowX: "hidden" }}>
      <style>{`
        @media (max-width: 768px) {
          .lp-demo-grid { grid-template-columns: 1fr !important; gap: 48px !important; }
          .lp-demo-phone { display: none !important; }
          .lp-how-grid { grid-template-columns: 1fr !important; gap: 40px !important; }
          .lp-dash-sidebar { display: none !important; }
          .lp-cta-inner { padding: 48px 24px !important; }
          .lp-section { padding: 80px 20px !important; }
          .lp-hero { padding: 100px 20px 60px !important; }
          .lp-nav-inner { padding: 12px 20px !important; }
        }
      `}</style>

      {/* ── Nav ─────────────────────────────────────────────────── */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, borderBottom: "1px solid rgba(255,255,255,0.06)", backdropFilter: "blur(20px)", background: "rgba(8,12,10,0.80)" }}>
        <div className="lp-nav-inner" style={{ maxWidth: "1200px", margin: "0 auto", padding: "16px 32px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "18px", fontWeight: 700, letterSpacing: "-0.03em" }}>
            el crew <span style={{ background: "linear-gradient(135deg, #1D9E75, #34D399)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>ai</span>
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Link href="/login" style={{ fontSize: "14px", color: "rgba(255,255,255,0.50)", textDecoration: "none", padding: "8px 16px" }}>Entrar</Link>
            <Link href="/login" style={{ background: "linear-gradient(135deg, #1D9E75, #059669)", color: "white", padding: "9px 20px", borderRadius: "10px", fontSize: "14px", fontWeight: 600, textDecoration: "none", boxShadow: "0 0 24px rgba(29,158,117,0.30)" }}>
              Probar gratis →
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────────────── */}
      <section className="lp-hero" style={{ position: "relative", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "120px 32px 80px", overflow: "hidden" }}>
        {/* Background orbs */}
        <div style={{ position: "absolute", top: "-10%", left: "50%", transform: "translateX(-50%)", width: "900px", height: "600px", borderRadius: "9999px", background: "radial-gradient(ellipse, rgba(29,158,117,0.18) 0%, rgba(29,158,117,0.04) 50%, transparent 70%)", filter: "blur(40px)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: "20%", right: "-5%", width: "500px", height: "500px", borderRadius: "9999px", background: "radial-gradient(ellipse, rgba(245,158,11,0.12) 0%, transparent 60%)", filter: "blur(60px)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "10%", left: "-5%", width: "400px", height: "400px", borderRadius: "9999px", background: "radial-gradient(ellipse, rgba(139,92,246,0.10) 0%, transparent 60%)", filter: "blur(60px)", pointerEvents: "none" }} />

        <div style={{ maxWidth: "900px", textAlign: "center", position: "relative" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", border: "1px solid rgba(29,158,117,0.25)", background: "rgba(29,158,117,0.08)", borderRadius: "9999px", padding: "6px 14px 6px 8px", fontSize: "13px", color: "#4ADE80", marginBottom: "32px" }}>
            <span style={{ background: "linear-gradient(135deg,#1D9E75,#34D399)", borderRadius: "9999px", padding: "2px 10px", fontSize: "11px", fontWeight: 700, color: "white" }}>NUEVO</span>
            Para pequeñas empresas en Costa Rica
          </div>

          <h1 style={{ fontSize: "clamp(44px,7vw,88px)", fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.04em", marginBottom: "28px" }}>
            Tu equipo de IA{" "}
            <br />
            <span style={{ background: "linear-gradient(135deg, #1D9E75 0%, #34D399 40%, #6EE7B7 80%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              ya está trabajando
            </span>
          </h1>

          <p style={{ fontSize: "clamp(16px,2vw,22px)", color: "rgba(255,255,255,0.55)", lineHeight: 1.65, marginBottom: "44px", maxWidth: "620px", margin: "0 auto 44px" }}>
            Carmen maneja tus emails y agenda. Marcos publica tu contenido en redes sociales. Todo por WhatsApp — sin apps nuevas, sin complicaciones.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", justifyContent: "center", marginBottom: "20px" }}>
            <Link href="/login" style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "linear-gradient(135deg, #1D9E75, #059669)", color: "white", padding: "16px 36px", borderRadius: "14px", fontSize: "16px", fontWeight: 700, textDecoration: "none", boxShadow: "0 0 40px rgba(29,158,117,0.35), 0 8px 32px rgba(0,0,0,0.30)" }}>
              Empezar gratis <span style={{ opacity: 0.8 }}>→</span>
            </Link>
            <a href="#demo" style={{ display: "inline-flex", alignItems: "center", gap: "8px", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.75)", padding: "16px 32px", borderRadius: "14px", fontSize: "16px", fontWeight: 500, textDecoration: "none", backdropFilter: "blur(8px)", background: "rgba(255,255,255,0.04)" }}>
              Ver demo
            </a>
          </div>
          <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.30)" }}>7 días gratis · Sin tarjeta · Cancelá cuando quieras</p>

          {/* Floating stat pills */}
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "12px", marginTop: "56px" }}>
            {[
              { icon: "✉️", label: "50+ emails/día", color: "rgba(29,158,117,0.15)", border: "rgba(29,158,117,0.25)" },
              { icon: "📸", label: "7 posts/semana", color: "rgba(245,158,11,0.12)", border: "rgba(245,158,11,0.25)" },
              { icon: "⚡", label: "Responde en < 5s", color: "rgba(139,92,246,0.12)", border: "rgba(139,92,246,0.25)" },
              { icon: "💬", label: "100% WhatsApp", color: "rgba(52,211,153,0.12)", border: "rgba(52,211,153,0.25)" },
            ].map((pill) => (
              <div key={pill.label} style={{ display: "inline-flex", alignItems: "center", gap: "8px", border: `1px solid ${pill.border}`, background: pill.color, borderRadius: "9999px", padding: "8px 16px", fontSize: "13px", color: "rgba(255,255,255,0.80)", backdropFilter: "blur(8px)" }}>
                <span>{pill.icon}</span>{pill.label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Agents split ────────────────────────────────────────── */}
      <section className="lp-section" style={{ padding: "120px 32px", position: "relative" }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "600px", height: "400px", background: "radial-gradient(ellipse, rgba(139,92,246,0.08) 0%, transparent 70%)", filter: "blur(60px)", pointerEvents: "none" }} />
        <div style={{ maxWidth: "1200px", margin: "0 auto", position: "relative" }}>
          <div style={{ textAlign: "center", marginBottom: "80px" }}>
            <p style={{ fontSize: "13px", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "#1D9E75", marginBottom: "16px" }}>Tu nuevo equipo</p>
            <h2 style={{ fontSize: "clamp(32px,5vw,56px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1 }}>
              Dos empleados.<br />
              <span style={{ background: "linear-gradient(135deg, #F59E0B, #F97316)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Una sola suscripción.</span>
            </h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(340px,1fr))", gap: "24px" }}>
            {/* Carmen card */}
            <div style={{ borderRadius: "24px", border: "1px solid rgba(29,158,117,0.20)", background: "linear-gradient(145deg, rgba(29,158,117,0.08) 0%, rgba(8,12,10,0.95) 60%)", padding: "40px", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: "-40px", right: "-40px", width: "200px", height: "200px", borderRadius: "9999px", background: "radial-gradient(ellipse, rgba(29,158,117,0.20) 0%, transparent 70%)", filter: "blur(30px)" }} />
              <div style={{ position: "relative" }}>
                <div style={{ display: "inline-flex", width: "72px", height: "72px", alignItems: "center", justifyContent: "center", borderRadius: "20px", background: "linear-gradient(135deg, rgba(29,158,117,0.30), rgba(29,158,117,0.10))", border: "1px solid rgba(29,158,117,0.30)", fontSize: "32px", marginBottom: "24px" }}>👩‍💼</div>
                <div style={{ display: "inline-block", marginLeft: "12px", verticalAlign: "middle", marginBottom: "24px" }}>
                  <h3 style={{ fontSize: "28px", fontWeight: 800, letterSpacing: "-0.02em" }}>Carmen</h3>
                  <p style={{ fontSize: "12px", fontWeight: 600, color: "#1D9E75", letterSpacing: "0.08em", textTransform: "uppercase" }}>Asistente Ejecutiva</p>
                </div>
                <p style={{ fontSize: "15px", color: "rgba(255,255,255,0.55)", lineHeight: 1.7, marginBottom: "28px" }}>Revisa tu Gmail cada mañana, te manda un resumen en WhatsApp y redacta respuestas profesionales que vos aprobás antes de enviar.</p>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {["Resumen diario a las 7:30am", "Borradores para aprobar con 'OK'", "Agenda en Google Calendar", "Alertas de emails urgentes"].map((f) => (
                    <div key={f} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px", color: "rgba(255,255,255,0.70)" }}>
                      <div style={{ width: "20px", height: "20px", borderRadius: "6px", background: "rgba(29,158,117,0.20)", border: "1px solid rgba(29,158,117,0.30)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", color: "#1D9E75", flexShrink: 0 }}>✓</div>
                      {f}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Marcos card */}
            <div style={{ borderRadius: "24px", border: "1px solid rgba(245,158,11,0.20)", background: "linear-gradient(145deg, rgba(245,158,11,0.07) 0%, rgba(8,12,10,0.95) 60%)", padding: "40px", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: "-40px", right: "-40px", width: "200px", height: "200px", borderRadius: "9999px", background: "radial-gradient(ellipse, rgba(245,158,11,0.20) 0%, transparent 70%)", filter: "blur(30px)" }} />
              <div style={{ position: "relative" }}>
                <div style={{ display: "inline-flex", width: "72px", height: "72px", alignItems: "center", justifyContent: "center", borderRadius: "20px", background: "linear-gradient(135deg, rgba(245,158,11,0.30), rgba(245,158,11,0.10))", border: "1px solid rgba(245,158,11,0.30)", fontSize: "32px", marginBottom: "24px" }}>🎨</div>
                <div style={{ display: "inline-block", marginLeft: "12px", verticalAlign: "middle", marginBottom: "24px" }}>
                  <h3 style={{ fontSize: "28px", fontWeight: 800, letterSpacing: "-0.02em" }}>Marcos</h3>
                  <p style={{ fontSize: "12px", fontWeight: 600, color: "#F59E0B", letterSpacing: "0.08em", textTransform: "uppercase" }}>Director de Comunidad</p>
                </div>
                <p style={{ fontSize: "15px", color: "rgba(255,255,255,0.55)", lineHeight: 1.7, marginBottom: "28px" }}>Arma tu calendario de contenido cada semana, lo publica automáticamente en Instagram y Facebook, y te reporta el rendimiento los viernes.</p>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {["Calendario de contenido semanal", "Publica en Instagram + Facebook", "Captions y hashtags optimizados", "Reporte de métricas cada viernes"].map((f) => (
                    <div key={f} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px", color: "rgba(255,255,255,0.70)" }}>
                      <div style={{ width: "20px", height: "20px", borderRadius: "6px", background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.30)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", color: "#F59E0B", flexShrink: 0 }}>✓</div>
                      {f}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── WhatsApp Demo ────────────────────────────────────────── */}
      <section id="demo" className="lp-section" style={{ padding: "120px 32px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 0%, rgba(29,158,117,0.04) 50%, transparent 100%)", pointerEvents: "none" }} />
        <div className="lp-demo-grid" style={{ maxWidth: "1200px", margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "80px", alignItems: "center" }}>
          {/* Left — copy */}
          <div>
            <p style={{ fontSize: "13px", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "#F59E0B", marginBottom: "16px" }}>Demo en vivo</p>
            <h2 style={{ fontSize: "clamp(32px,4vw,52px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1, marginBottom: "24px" }}>
              Así se ve en tu{" "}
              <span style={{ background: "linear-gradient(135deg, #25D366, #128C7E)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>WhatsApp</span>
            </h2>
            <p style={{ fontSize: "16px", color: "rgba(255,255,255,0.50)", lineHeight: 1.7, marginBottom: "40px" }}>Sin apps que instalar. Sin capacitación. Carmen y Marcos te escriben como si fueran parte de tu equipo — solo que nunca descansan.</p>

            {/* Toggle */}
            <div style={{ display: "inline-flex", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", padding: "4px", gap: "4px", marginBottom: "32px" }}>
              <button onClick={() => setActiveChat("carmen")} style={{ padding: "10px 24px", borderRadius: "10px", fontSize: "14px", fontWeight: 600, border: "none", cursor: "pointer", transition: "all 0.2s", background: activeChat === "carmen" ? "linear-gradient(135deg,#1D9E75,#059669)" : "transparent", color: activeChat === "carmen" ? "white" : "rgba(255,255,255,0.45)", boxShadow: activeChat === "carmen" ? "0 4px 16px rgba(29,158,117,0.30)" : "none" }}>
                👩‍💼 Carmen
              </button>
              <button onClick={() => setActiveChat("marcos")} style={{ padding: "10px 24px", borderRadius: "10px", fontSize: "14px", fontWeight: 600, border: "none", cursor: "pointer", transition: "all 0.2s", background: activeChat === "marcos" ? "linear-gradient(135deg,#F59E0B,#D97706)" : "transparent", color: activeChat === "marcos" ? "white" : "rgba(255,255,255,0.45)", boxShadow: activeChat === "marcos" ? "0 4px 16px rgba(245,158,11,0.30)" : "none" }}>
                🎨 Marcos
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {[
                { icon: "💬", text: "Aprobá borradores con solo responder \"OK\"" },
                { icon: "📋", text: "Resumen de emails cada mañana a las 7:30am" },
                { icon: "📸", text: "Posts publicados sin que hagas nada" },
              ].map((item) => (
                <div key={item.text} style={{ display: "flex", alignItems: "center", gap: "14px", fontSize: "14px", color: "rgba(255,255,255,0.60)" }}>
                  <span style={{ fontSize: "18px" }}>{item.icon}</span>{item.text}
                </div>
              ))}
            </div>
          </div>

          {/* Right — phone */}
          <div className="lp-demo-phone" style={{ display: "flex", justifyContent: "center" }}>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", inset: "-20px", background: `radial-gradient(ellipse, ${activeChat === "carmen" ? "rgba(29,158,117,0.20)" : "rgba(245,158,11,0.15)"} 0%, transparent 70%)`, filter: "blur(30px)", transition: "all 0.4s" }} />
              <div style={{ position: "relative", width: "300px", borderRadius: "32px", border: "3px solid rgba(255,255,255,0.10)", overflow: "hidden", boxShadow: "0 40px 80px rgba(0,0,0,0.60)" }}>
                <div style={{ background: "#128C7E", padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ width: "38px", height: "38px", borderRadius: "9999px", background: "rgba(255,255,255,0.20)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}>{activeChat === "carmen" ? "👩‍💼" : "🎨"}</div>
                  <div>
                    <div style={{ fontSize: "14px", fontWeight: 600, color: "white" }}>{activeChat === "carmen" ? "Carmen IA" : "Marcos IA"}</div>
                    <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.65)" }}>● en línea ahora</div>
                  </div>
                </div>
                <div style={{ height: "500px", overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "10px", background: "#0d1117" }}>
                  {messages.map((msg, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: msg.from === "owner" ? "flex-end" : "flex-start" }}>
                      <div style={{ maxWidth: "85%", borderRadius: "14px", padding: "8px 12px", fontSize: "12px", lineHeight: 1.6, background: msg.from === "owner" ? "linear-gradient(135deg,#005c4b,#00473c)" : "rgba(255,255,255,0.07)", color: msg.from === "owner" ? "white" : "rgba(255,255,255,0.85)", borderTopRightRadius: msg.from === "owner" ? "4px" : "14px", borderTopLeftRadius: msg.from !== "owner" ? "4px" : "14px", border: msg.from !== "owner" ? "1px solid rgba(255,255,255,0.08)" : "none" }}>
                        <p style={{ whiteSpace: "pre-line", margin: 0 }}>{msg.text}</p>
                        <p style={{ margin: "4px 0 0", textAlign: "right", fontSize: "10px", color: msg.from === "owner" ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.30)" }}>{msg.time}{msg.from === "owner" && " ✓✓"}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ background: "#161b22", padding: "12px 14px", display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{ flex: 1, borderRadius: "9999px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)", padding: "8px 14px", fontSize: "12px", color: "rgba(255,255,255,0.25)" }}>Escribí un mensaje...</div>
                  <div style={{ width: "34px", height: "34px", borderRadius: "9999px", background: "linear-gradient(135deg,#128C7E,#075E54)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px" }}>🎤</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Dashboard ────────────────────────────────────────────── */}
      <section className="lp-section" style={{ padding: "120px 32px", position: "relative" }}>
        <div style={{ position: "absolute", top: "30%", right: 0, width: "600px", height: "600px", background: "radial-gradient(ellipse, rgba(139,92,246,0.08) 0%, transparent 65%)", filter: "blur(80px)", pointerEvents: "none" }} />
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "64px" }}>
            <p style={{ fontSize: "13px", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "#8B5CF6", marginBottom: "16px" }}>Dashboard</p>
            <h2 style={{ fontSize: "clamp(32px,5vw,56px)", fontWeight: 800, letterSpacing: "-0.03em" }}>
              Control total.{" "}
              <span style={{ background: "linear-gradient(135deg,#8B5CF6,#A78BFA)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>En tiempo real.</span>
            </h2>
          </div>

          {/* Browser mockup */}
          <div style={{ borderRadius: "20px", border: "1px solid rgba(255,255,255,0.08)", overflow: "hidden", background: "#0D1117", boxShadow: "0 40px 100px rgba(0,0,0,0.60), 0 0 0 1px rgba(255,255,255,0.04)" }}>
            <div style={{ background: "#161B22", borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "14px 20px", display: "flex", alignItems: "center", gap: "14px" }}>
              <div style={{ display: "flex", gap: "7px" }}>
                <div style={{ width: "12px", height: "12px", borderRadius: "9999px", background: "#FF5F57" }} />
                <div style={{ width: "12px", height: "12px", borderRadius: "9999px", background: "#FEBC2E" }} />
                <div style={{ width: "12px", height: "12px", borderRadius: "9999px", background: "#28C840" }} />
              </div>
              <div style={{ flex: 1, maxWidth: "320px", margin: "0 auto", borderRadius: "8px", background: "rgba(255,255,255,0.05)", padding: "6px 14px", fontSize: "12px", color: "rgba(255,255,255,0.30)", textAlign: "center" }}>app.elcrewai.com/dashboard</div>
            </div>

            <div style={{ display: "flex", minHeight: "440px" }}>
              {/* Sidebar */}
              <div className="lp-dash-sidebar" style={{ width: "220px", borderRight: "1px solid rgba(255,255,255,0.05)", background: "#0D1117", padding: "20px 16px", display: "flex", flexDirection: "column", gap: "4px", flexShrink: 0 }}>
                <div style={{ padding: "8px 12px", marginBottom: "20px", fontSize: "16px", fontWeight: 800, letterSpacing: "-0.02em" }}>el crew <span style={{ background: "linear-gradient(135deg,#1D9E75,#34D399)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>ai</span></div>
                {[
                  { icon: "⚡", label: "Inicio", active: true, color: "#1D9E75", bg: "rgba(29,158,117,0.12)" },
                  { icon: "🏢", label: "Mi Negocio", active: false },
                  { icon: "📅", label: "Calendario", active: false },
                  { icon: "📋", label: "Actividad", active: false },
                  { icon: "⚙️", label: "Configuración", active: false },
                ].map((item) => (
                  <div key={item.label} style={{ display: "flex", alignItems: "center", gap: "10px", borderRadius: "10px", padding: "9px 12px", fontSize: "13px", background: item.active ? item.bg : "transparent", color: item.active ? item.color : "rgba(255,255,255,0.35)", fontWeight: item.active ? 600 : 400 }}>
                    <span style={{ fontSize: "14px" }}>{item.icon}</span>{item.label}
                  </div>
                ))}
                <div style={{ marginTop: "auto" }}>
                  <div style={{ borderRadius: "10px", border: "1px solid rgba(29,158,117,0.20)", background: "rgba(29,158,117,0.06)", padding: "14px" }}>
                    <div style={{ fontSize: "11px", fontWeight: 700, color: "#1D9E75", marginBottom: "6px", letterSpacing: "0.05em" }}>TRIAL ACTIVO</div>
                    <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.50)", marginBottom: "10px" }}>5 días restantes</div>
                    <div style={{ height: "4px", borderRadius: "9999px", background: "rgba(255,255,255,0.08)" }}>
                      <div style={{ width: "72%", height: "100%", borderRadius: "9999px", background: "linear-gradient(90deg,#1D9E75,#34D399)" }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div style={{ flex: 1, padding: "28px", overflow: "hidden" }}>
                <div style={{ marginBottom: "24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <h3 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "4px", letterSpacing: "-0.02em" }}>Buenos días, Andrés ☀️</h3>
                    <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)" }}>Lunes 17 de marzo · Tu equipo trabajó toda la noche</p>
                  </div>
                  <div style={{ borderRadius: "10px", border: "1px solid rgba(255,255,255,0.08)", padding: "8px 16px", fontSize: "12px", color: "rgba(255,255,255,0.45)", background: "rgba(255,255,255,0.03)" }}>Hoy: 17 Mar</div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "14px", marginBottom: "24px" }}>
                  {[
                    { icon: "👩‍💼", label: "Carmen", value: "12", sub: "emails hoy", color: "#1D9E75", bg: "rgba(29,158,117,0.10)", border: "rgba(29,158,117,0.20)", badge: "Activa" },
                    { icon: "🎨", label: "Marcos", value: "3", sub: "posts esta semana", color: "#F59E0B", bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.20)", badge: "Activo" },
                    { icon: "⏱️", label: "Tiempo ahorrado", value: "4h", sub: "esta semana", color: "#8B5CF6", bg: "rgba(139,92,246,0.08)", border: "rgba(139,92,246,0.20)", badge: "" },
                  ].map((card) => (
                    <div key={card.label} style={{ borderRadius: "14px", border: `1px solid ${card.border}`, background: card.bg, padding: "16px" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "7px", fontSize: "13px", fontWeight: 600 }}><span>{card.icon}</span>{card.label}</div>
                        {card.badge && <span style={{ borderRadius: "6px", background: card.bg, border: `1px solid ${card.border}`, color: card.color, padding: "2px 8px", fontSize: "10px", fontWeight: 600 }}>{card.badge}</span>}
                      </div>
                      <div style={{ fontSize: "32px", fontWeight: 800, color: card.color, letterSpacing: "-0.03em" }}>{card.value}</div>
                      <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", marginTop: "2px" }}>{card.sub}</div>
                    </div>
                  ))}
                </div>

                <div>
                  <div style={{ fontSize: "12px", fontWeight: 600, color: "rgba(255,255,255,0.40)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "12px" }}>Actividad reciente</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {activityFeed.map((item, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px", borderRadius: "10px", background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.04)", padding: "10px 14px" }}>
                        <span style={{ fontSize: "14px" }}>{item.icon}</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ fontSize: "12px", fontWeight: 600, color: item.teal ? "#1D9E75" : "#F59E0B" }}>{item.agent}</span>{" "}
                          <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.45)" }}>{item.action}</span>
                        </div>
                        <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)", flexShrink: 0 }}>{item.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────── */}
      <section style={{ padding: "120px 32px", position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 0%, rgba(245,158,11,0.03) 50%, transparent 100%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: "900px", margin: "0 auto", position: "relative" }}>
          <div style={{ textAlign: "center", marginBottom: "80px" }}>
            <p style={{ fontSize: "13px", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "#F59E0B", marginBottom: "16px" }}>Cómo funciona</p>
            <h2 style={{ fontSize: "clamp(32px,5vw,56px)", fontWeight: 800, letterSpacing: "-0.03em" }}>
              Listo en{" "}
              <span style={{ background: "linear-gradient(135deg,#F59E0B,#F97316)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>10 minutos.</span>
            </h2>
          </div>

          <div style={{ position: "relative" }}>
            {/* Connector line */}
            <div style={{ position: "absolute", top: "40px", left: "calc(16.6% + 20px)", right: "calc(16.6% + 20px)", height: "1px", background: "linear-gradient(90deg, rgba(29,158,117,0.40), rgba(245,158,11,0.40), rgba(139,92,246,0.40))", display: "none" }} />
            <div className="lp-how-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "32px" }}>
              {[
                { n: "1", icon: "📱", title: "Registrá tu negocio", desc: "Contale a Carmen y Marcos quién sos en 5 minutos por WhatsApp. Ellos se adaptan a tu industria y tono.", color: "#1D9E75", glow: "rgba(29,158,117,0.20)" },
                { n: "2", icon: "🔗", title: "Conectá tus herramientas", desc: "Gmail, Google Calendar, Instagram y Facebook. Un clic por cada uno. Todo cifrado y seguro.", color: "#F59E0B", glow: "rgba(245,158,11,0.15)" },
                { n: "3", icon: "🚀", title: "A trabajar", desc: "Mañana a las 7:30am Carmen te manda el primer resumen. Marcos propone el calendario el lunes.", color: "#8B5CF6", glow: "rgba(139,92,246,0.15)" },
              ].map((step) => (
                <div key={step.n} style={{ textAlign: "center", position: "relative" }}>
                  <div style={{ position: "relative", display: "inline-block", marginBottom: "24px" }}>
                    <div style={{ width: "80px", height: "80px", borderRadius: "24px", background: `radial-gradient(ellipse at top, ${step.glow} 0%, rgba(255,255,255,0.04) 100%)`, border: `1px solid ${step.color}30`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "32px", margin: "0 auto", boxShadow: `0 0 30px ${step.glow}` }}>{step.icon}</div>
                    <div style={{ position: "absolute", top: "-6px", right: "-6px", width: "22px", height: "22px", borderRadius: "9999px", background: step.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: 800, color: "white" }}>{step.n}</div>
                  </div>
                  <h3 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "12px", letterSpacing: "-0.02em" }}>{step.title}</h3>
                  <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.45)", lineHeight: 1.7 }}>{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Pricing ──────────────────────────────────────────────── */}
      <section className="lp-section" style={{ padding: "120px 32px", position: "relative" }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "700px", height: "500px", background: "radial-gradient(ellipse, rgba(29,158,117,0.10) 0%, transparent 65%)", filter: "blur(80px)", pointerEvents: "none" }} />
        <div style={{ maxWidth: "520px", margin: "0 auto", textAlign: "center", position: "relative" }}>
          <p style={{ fontSize: "13px", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "#1D9E75", marginBottom: "16px" }}>Precios</p>
          <h2 style={{ fontSize: "clamp(32px,5vw,52px)", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: "12px" }}>Un precio.<br />Todo incluido.</h2>
          <p style={{ fontSize: "16px", color: "rgba(255,255,255,0.45)", marginBottom: "48px" }}>Carmen y Marcos, los dos agentes, todas las integraciones.</p>

          <div style={{ borderRadius: "24px", border: "1px solid rgba(29,158,117,0.25)", background: "linear-gradient(145deg, rgba(29,158,117,0.08) 0%, rgba(13,17,23,0.95) 70%)", padding: "40px", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "1px", background: "linear-gradient(90deg, transparent, rgba(29,158,117,0.60), transparent)" }} />
            <div style={{ position: "relative" }}>
              <div style={{ display: "inline-block", background: "linear-gradient(135deg,rgba(29,158,117,0.20),rgba(29,158,117,0.08))", border: "1px solid rgba(29,158,117,0.30)", borderRadius: "8px", padding: "4px 12px", fontSize: "12px", fontWeight: 700, color: "#1D9E75", letterSpacing: "0.05em", marginBottom: "20px" }}>PLAN COMPLETO</div>

              <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: "4px", marginBottom: "8px" }}>
                <span style={{ fontSize: "64px", fontWeight: 900, letterSpacing: "-0.04em", lineHeight: 1 }}>$49</span>
                <span style={{ fontSize: "16px", color: "rgba(255,255,255,0.40)", marginBottom: "12px" }}>/mes</span>
              </div>
              <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.35)", marginBottom: "32px" }}>~₡25,000 · Primeros 7 días gratis</p>

              <div style={{ height: "1px", background: "rgba(255,255,255,0.06)", marginBottom: "24px" }} />

              <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginBottom: "32px", textAlign: "left" }}>
                {[
                  { f: "Carmen: resumen diario de emails", icon: "✉️" },
                  { f: "Marcos: calendario de contenido semanal", icon: "📅" },
                  { f: "Publicación automática Instagram + Facebook", icon: "📸" },
                  { f: "Aprobación de borradores por WhatsApp", icon: "💬" },
                  { f: "Dashboard web con actividad en tiempo real", icon: "📊" },
                  { f: "Conexión con Gmail y Google Calendar", icon: "🔗" },
                  { f: "Soporte directo por WhatsApp", icon: "🛟" },
                ].map(({ f, icon }) => (
                  <div key={f} style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "14px", color: "rgba(255,255,255,0.70)" }}>
                    <span style={{ fontSize: "16px", flexShrink: 0 }}>{icon}</span>{f}
                  </div>
                ))}
              </div>

              <Link href="/login" style={{ display: "block", borderRadius: "14px", background: "linear-gradient(135deg,#1D9E75,#059669)", color: "white", padding: "18px", fontSize: "16px", fontWeight: 700, textDecoration: "none", textAlign: "center", boxShadow: "0 8px 40px rgba(29,158,117,0.35), 0 0 0 1px rgba(29,158,117,0.20)" }}>
                Empezar gratis — 7 días →
              </Link>
              <p style={{ marginTop: "16px", fontSize: "12px", color: "rgba(255,255,255,0.25)" }}>Sin tarjeta de crédito para el trial</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────── */}
      <section style={{ padding: "80px 32px 120px" }}>
        <div style={{ maxWidth: "680px", margin: "0 auto" }}>
          <h2 style={{ fontSize: "clamp(28px,4vw,44px)", fontWeight: 800, letterSpacing: "-0.03em", textAlign: "center", marginBottom: "56px" }}>Preguntas<br /><span style={{ color: "rgba(255,255,255,0.35)" }}>frecuentes</span></h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {faqs.map((faq, i) => (
              <div key={i} style={{ borderRadius: "16px", border: `1px solid ${openFaq === i ? "rgba(29,158,117,0.25)" : "rgba(255,255,255,0.06)"}`, background: openFaq === i ? "rgba(29,158,117,0.05)" : "rgba(255,255,255,0.02)", overflow: "hidden", transition: "all 0.2s" }}>
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 28px", textAlign: "left", background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.90)" }}>
                  <span style={{ fontWeight: 600, fontSize: "15px", paddingRight: "20px" }}>{faq.q}</span>
                  <span style={{ flexShrink: 0, width: "28px", height: "28px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.10)", background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", color: openFaq === i ? "#1D9E75" : "rgba(255,255,255,0.40)", transition: "all 0.2s", transform: openFaq === i ? "rotate(45deg)" : "none" }}>+</span>
                </button>
                {openFaq === i && (
                  <div style={{ padding: "0 28px 22px", fontSize: "14px", color: "rgba(255,255,255,0.50)", lineHeight: 1.75 }}>{faq.a}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ────────────────────────────────────────────── */}
      <section style={{ padding: "40px 32px 120px" }}>
        <div style={{ maxWidth: "860px", margin: "0 auto" }}>
          <div className="lp-cta-inner" style={{ borderRadius: "28px", background: "linear-gradient(135deg, rgba(29,158,117,0.15) 0%, rgba(8,12,10,0.90) 50%, rgba(245,158,11,0.10) 100%)", border: "1px solid rgba(255,255,255,0.08)", padding: "80px 60px", textAlign: "center", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "600px", height: "400px", background: "radial-gradient(ellipse, rgba(29,158,117,0.15) 0%, transparent 65%)", filter: "blur(60px)", pointerEvents: "none" }} />
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "1px", background: "linear-gradient(90deg, transparent, rgba(29,158,117,0.50), rgba(245,158,11,0.30), transparent)" }} />
            <div style={{ position: "relative" }}>
              <div style={{ fontSize: "56px", marginBottom: "24px" }}>🚀</div>
              <h2 style={{ fontSize: "clamp(28px,5vw,52px)", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: "20px", lineHeight: 1.1 }}>
                Tu equipo IA<br />
                <span style={{ background: "linear-gradient(135deg,#1D9E75,#34D399,#6EE7B7)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>te está esperando</span>
              </h2>
              <p style={{ fontSize: "18px", color: "rgba(255,255,255,0.45)", lineHeight: 1.7, marginBottom: "40px", maxWidth: "480px", margin: "0 auto 40px" }}>
                En 10 minutos Carmen y Marcos van a saber quién sos y qué necesitás. Mañana te mandan el primer resumen.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", justifyContent: "center" }}>
                <Link href="/login" style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "linear-gradient(135deg,#1D9E75,#059669)", color: "white", padding: "18px 40px", borderRadius: "14px", fontSize: "16px", fontWeight: 700, textDecoration: "none", boxShadow: "0 0 50px rgba(29,158,117,0.40)" }}>
                  Empezar gratis ahora →
                </Link>
              </div>
              <p style={{ marginTop: "20px", fontSize: "13px", color: "rgba(255,255,255,0.25)" }}>7 días de prueba · Sin tarjeta · Cancelá cuando quieras</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer style={{ borderTop: "1px solid rgba(255,255,255,0.05)", padding: "40px 32px" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "16px" }}>
          <div style={{ fontSize: "16px", fontWeight: 800, letterSpacing: "-0.02em" }}>
            el crew <span style={{ background: "linear-gradient(135deg,#1D9E75,#34D399)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>ai</span>
          </div>
          <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.25)", textAlign: "center" }}>Hecho con ❤️ en Costa Rica · © {new Date().getFullYear()} el crew ai</p>
          <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
            <Link href="/legal/terms" style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", textDecoration: "none" }}>Términos</Link>
            <Link href="/legal/privacy" style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", textDecoration: "none" }}>Privacidad</Link>
            <Link href="/login" style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", textDecoration: "none" }}>Iniciar sesión →</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
