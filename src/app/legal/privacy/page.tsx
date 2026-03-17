import Link from "next/link";

export const metadata = {
  title: "Política de Privacidad — el crew ai",
  description: "Política de privacidad del servicio el crew ai",
};

export default function PrivacyPage() {
  return (
    <div style={{ background: "#080C0A", minHeight: "100vh", color: "#e2e8e4" }}>
      {/* Nav */}
      <nav
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          padding: "0 24px",
          height: 64,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "rgba(8,12,10,0.9)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <Link href="/" style={{ textDecoration: "none" }}>
          <span
            style={{
              fontSize: 20,
              fontWeight: 700,
              background: "linear-gradient(135deg, #1D9E75, #F59E0B)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            el crew ai
          </span>
        </Link>
        <Link
          href="/"
          style={{
            fontSize: 13,
            color: "#9ca3af",
            textDecoration: "none",
          }}
        >
          ← Volver al inicio
        </Link>
      </nav>

      {/* Content */}
      <div
        style={{
          maxWidth: 720,
          margin: "0 auto",
          padding: "112px 24px 80px",
        }}
      >
        <h1
          style={{
            fontSize: "clamp(28px, 5vw, 42px)",
            fontWeight: 800,
            marginBottom: 8,
            lineHeight: 1.15,
          }}
        >
          Política de Privacidad
        </h1>
        <p style={{ color: "#6b7280", fontSize: 14, marginBottom: 48 }}>
          Última actualización: marzo 2025
        </p>

        <LegalSection title="1. Quiénes somos">
          el crew ai es operado por Journey Marketing & Events, con sede en Costa Rica.
          Esta política describe cómo recopilamos, usamos y protegemos tu información
          personal cuando usás nuestro servicio. Nos comprometemos a proteger tu privacidad
          de acuerdo con la Ley de Protección de la Persona frente al Tratamiento de sus
          Datos Personales (Ley 8968) de Costa Rica.
        </LegalSection>

        <LegalSection title="2. Información que recopilamos">
          Recopilamos la siguiente información cuando usás el crew ai:
        </LegalSection>

        <ul
          style={{
            color: "#9ca3af",
            fontSize: 15,
            lineHeight: 2,
            paddingLeft: 24,
            marginBottom: 36,
            marginTop: -20,
          }}
        >
          <li><strong style={{ color: "#e2e8e4" }}>Cuenta:</strong> dirección de email para autenticación.</li>
          <li><strong style={{ color: "#e2e8e4" }}>Negocio:</strong> nombre, tipo, descripción, número de WhatsApp.</li>
          <li><strong style={{ color: "#e2e8e4" }}>Integraciones:</strong> tokens de acceso de Gmail y Meta (almacenados cifrados con AES-256).</li>
          <li><strong style={{ color: "#e2e8e4" }}>Contenido:</strong> emails, borradores, posts y notas que procesamos para prestarte el servicio.</li>
          <li><strong style={{ color: "#e2e8e4" }}>Uso:</strong> registro de actividad de los agentes (sin contenido sensible de emails).</li>
        </ul>

        <LegalSection title="3. Cómo usamos tu información">
          Usamos tu información exclusivamente para prestarte el servicio: que Carmen gestione
          tus emails y agenda, y que Marcos administre tus redes sociales. No vendemos,
          arrendamos ni compartimos tu información personal con terceros para fines
          comerciales. Usamos proveedores de infraestructura (Supabase, Vercel, Anthropic)
          solo como procesadores de datos bajo acuerdos de confidencialidad.
        </LegalSection>

        <LegalSection title="4. Tokens de acceso y credenciales">
          Los tokens de acceso de Gmail y Meta se almacenan cifrados con AES-256-CBC en
          nuestra base de datos. Solo los agentes acceden a ellos durante la ejecución de
          tareas. Nunca los compartimos con terceros ni los usamos fuera del contexto de tu
          negocio. Podés revocar el acceso en cualquier momento desde el panel de
          configuración o directamente en la cuenta de Google/Meta.
        </LegalSection>

        <LegalSection title="5. Mensajes de WhatsApp">
          Procesamos mensajes de WhatsApp enviados a los números de los agentes para el
          flujo de onboarding y aprobaciones. Solo guardamos el historial necesario para
          el funcionamiento del servicio. No leemos ni almacenamos conversaciones de
          WhatsApp ajenas al servicio.
        </LegalSection>

        <LegalSection title="6. Seguridad de los datos">
          Implementamos medidas de seguridad estándar de la industria: cifrado en tránsito
          (HTTPS/TLS), cifrado en reposo para credenciales, Row Level Security en la base
          de datos, y verificación HMAC para todos los webhooks. Sin embargo, ningún sistema
          es 100% seguro. Te notificaremos en un plazo de 72 horas si detectamos una
          brecha de seguridad que afecte tus datos.
        </LegalSection>

        <LegalSection title="7. Retención de datos">
          Guardamos tus datos mientras tu cuenta esté activa. Si cancelás tu suscripción,
          tus datos se eliminan después de 30 días. Podés solicitar la eliminación inmediata
          contactándonos. Los registros de actividad se conservan por 90 días para fines
          de auditoría.
        </LegalSection>

        <LegalSection title="8. Tus derechos">
          Tenés derecho a acceder, rectificar o eliminar tu información personal en cualquier
          momento. También podés solicitar una copia de tus datos o revocar el consentimiento
          para su procesamiento. Para ejercer estos derechos, contactanos en{" "}
          <a
            href="mailto:privacidad@elcrewai.com"
            style={{ color: "#1D9E75", textDecoration: "none" }}
          >
            privacidad@elcrewai.com
          </a>
          . Respondemos en un plazo de 10 días hábiles.
        </LegalSection>

        <LegalSection title="9. Cookies y seguimiento">
          Usamos únicamente las cookies necesarias para mantener tu sesión autenticada
          (cookies de Supabase Auth). No usamos cookies de seguimiento ni de publicidad.
          No compartimos datos con redes publicitarias.
        </LegalSection>

        <LegalSection title="10. Menores de edad">
          el crew ai está diseñado para uso empresarial y no está dirigido a personas
          menores de 18 años. No recopilamos intencionalmente información de menores.
        </LegalSection>

        <LegalSection title="11. Cambios a esta política">
          Podemos actualizar esta política periódicamente. Te notificaremos por email y
          WhatsApp ante cambios significativos. La versión más reciente siempre estará
          disponible en esta página.
        </LegalSection>

        <LegalSection title="12. Contacto">
          Para consultas sobre privacidad o para ejercer tus derechos:{" "}
          <a
            href="mailto:privacidad@elcrewai.com"
            style={{ color: "#1D9E75", textDecoration: "none" }}
          >
            privacidad@elcrewai.com
          </a>
          . Journey Marketing & Events, San José, Costa Rica.
        </LegalSection>
      </div>
    </div>
  );
}

function LegalSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section style={{ marginBottom: 36 }}>
      <h2
        style={{
          fontSize: 17,
          fontWeight: 600,
          color: "#e2e8e4",
          marginBottom: 10,
        }}
      >
        {title}
      </h2>
      <p
        style={{
          fontSize: 15,
          lineHeight: 1.75,
          color: "#9ca3af",
        }}
      >
        {children}
      </p>
    </section>
  );
}
