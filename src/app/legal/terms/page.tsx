import Link from "next/link";

export const metadata = {
  title: "Términos y Condiciones — el crew ai",
  description: "Términos y condiciones del servicio el crew ai",
};

export default function TermsPage() {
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
          Términos y Condiciones
        </h1>
        <p style={{ color: "#6b7280", fontSize: 14, marginBottom: 48 }}>
          Última actualización: marzo 2025
        </p>

        <LegalSection title="1. Aceptación de los términos">
          Al crear una cuenta y usar el crew ai, aceptás estos Términos y Condiciones en su
          totalidad. Si no estás de acuerdo con alguna parte de estos términos, no podés usar
          el servicio. Estos términos se rigen por las leyes de la República de Costa Rica.
        </LegalSection>

        <LegalSection title="2. Descripción del servicio">
          el crew ai es una plataforma de asistentes de inteligencia artificial (Carmen y
          Marcos) diseñada para pequeñas y medianas empresas en Costa Rica. Los agentes
          asisten en la gestión de emails, calendario, y redes sociales mediante WhatsApp y
          un panel de control web. El servicio se ofrece bajo un modelo de suscripción mensual
          con un período de prueba inicial de 7 días.
        </LegalSection>

        <LegalSection title="3. Cuentas de usuario">
          Para usar el crew ai necesitás crear una cuenta con tu dirección de correo
          electrónico. Sos responsable de mantener la confidencialidad de tu cuenta y de
          todas las actividades que ocurran bajo ella. Debés notificarnos inmediatamente
          ante cualquier uso no autorizado. Solo podés tener una cuenta activa por negocio.
        </LegalSection>

        <LegalSection title="4. Período de prueba y facturación">
          Al registrarte, obtenés 7 días de prueba gratuita con acceso completo. Al finalizar
          el período de prueba, la cuenta pasa a estado pausado hasta que confirmes tu
          suscripción. El cobro se realiza mensualmente mediante Onvo Pay. Si cancelás tu
          suscripción, mantenés acceso hasta el final del período pagado. No ofrecemos
          reembolsos por períodos parciales.
        </LegalSection>

        <LegalSection title="5. Uso aceptable">
          Te comprometés a usar el crew ai únicamente para fines legales y de acuerdo con
          estos términos. No podés usar el servicio para enviar spam, contenido ilegal,
          material ofensivo o engañoso. No podés intentar acceder a datos de otros usuarios
          ni a partes del sistema que no te pertenecen. Nos reservamos el derecho de
          suspender cuentas que violen estas condiciones.
        </LegalSection>

        <LegalSection title="6. Integraciones de terceros">
          el crew ai se integra con servicios de terceros como Gmail, Google Calendar,
          Meta (Facebook/Instagram) y WhatsApp. El uso de estas integraciones está sujeto
          a los términos de cada proveedor. No somos responsables por cambios, interrupciones
          o fallas en servicios de terceros. Podés desconectar cualquier integración en
          cualquier momento desde el panel de configuración.
        </LegalSection>

        <LegalSection title="7. Inteligencia artificial y exactitud">
          Los agentes Carmen y Marcos usan modelos de inteligencia artificial. Si bien
          trabajamos para que sus respuestas sean precisas y útiles, no garantizamos la
          exactitud absoluta de todo contenido generado. Siempre revisás y aprobás las
          acciones importantes (emails, publicaciones) antes de que los agentes las ejecuten.
          Sos el responsable final de las comunicaciones de tu negocio.
        </LegalSection>

        <LegalSection title="8. Propiedad intelectual">
          el crew ai y todos sus componentes (diseño, código, marca) son propiedad de
          Journey Marketing & Events. Los contenidos que generás con el servicio (borradores
          de emails, posts) son de tu propiedad. Nos otorgás una licencia limitada para
          procesar esos contenidos únicamente con el fin de prestar el servicio.
        </LegalSection>

        <LegalSection title="9. Limitación de responsabilidad">
          En la máxima medida permitida por la ley, el crew ai no se responsabiliza por
          daños indirectos, incidentales o consecuentes derivados del uso o imposibilidad
          de uso del servicio. Nuestra responsabilidad total no excederá el monto pagado
          por el servicio en los 3 meses previos al incidente.
        </LegalSection>

        <LegalSection title="10. Cambios a los términos">
          Podemos actualizar estos términos en cualquier momento. Te notificaremos por
          email y WhatsApp con al menos 14 días de anticipación antes de que entren en
          vigencia cambios significativos. El uso continuado del servicio después de los
          cambios implica tu aceptación.
        </LegalSection>

        <LegalSection title="11. Contacto">
          Para consultas sobre estos términos, escribinos a{" "}
          <a
            href="mailto:hola@elcrewai.com"
            style={{ color: "#1D9E75", textDecoration: "none" }}
          >
            hola@elcrewai.com
          </a>{" "}
          o contactanos por WhatsApp.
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
