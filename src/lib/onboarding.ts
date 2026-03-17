import { createServiceClient } from "./supabase/service";
import { sendText, sendList } from "./meta-whatsapp";
import type { OnboardingStep } from "@/types";

const BUSINESS_TYPES = [
  { id: "restaurante", title: "1. Restaurante / cafetería" },
  { id: "salon", title: "2. Salón de belleza / spa" },
  { id: "tienda", title: "3. Tienda / comercio" },
  { id: "clinica", title: "4. Clínica / consultorio" },
  { id: "otro", title: "5. Otro tipo de negocio" },
];

const BUSINESS_TONES = [
  { id: "profesional", title: "1. Profesional y formal" },
  { id: "casual", title: "2. Casual y amigable" },
  { id: "divertido", title: "3. Divertido y energético" },
];

export async function handleOnboarding(
  phone: string,
  messageText: string
): Promise<void> {
  const supabase = createServiceClient();

  let { data: session } = await supabase
    .from("onboarding_sessions")
    .select("*")
    .eq("phone_number", phone)
    .maybeSingle();

  // Crear sesión nueva si no existe
  if (!session) {
    const { data: newSession } = await supabase
      .from("onboarding_sessions")
      .insert({ phone_number: phone, step: "start", collected_data: {} })
      .select()
      .single();
    session = newSession;

    await sendText(
      phone,
      `¡Hola! 👋 Soy el asistente de *el crew ai*.\n\n` +
        `Vamos a configurar los agentes de IA para tu negocio. ` +
        `Solo necesito hacerte unas preguntas rápidas.\n\n` +
        `¿Cuál es el *nombre de tu negocio*?`
    );
    return;
  }

  const currentStep = session.step as OnboardingStep;
  const collected = session.collected_data ?? {};

  switch (currentStep) {
    case "start": {
      // Guardar nombre, preguntar tipo
      const name = messageText.trim();
      await updateSession(supabase, phone, "type", { ...collected, name });

      await sendList(
        phone,
        `¡Perfecto, ${name}! 🎉`,
        "¿Cuál es el tipo de tu negocio?",
        BUSINESS_TYPES
      );
      break;
    }

    case "name":
    case "type": {
      // Determinar tipo seleccionado (por número o texto)
      const typeInput = messageText.trim().toLowerCase();
      const typeMatch =
        BUSINESS_TYPES.find((t) => t.id === typeInput) ??
        BUSINESS_TYPES[parseInt(typeInput) - 1];

      const businessType = typeMatch?.id ?? "otro";
      await updateSession(supabase, phone, "tone", {
        ...collected,
        type: businessType,
      });

      await sendList(
        phone,
        "Entendido 👌",
        "¿Qué tono querés que usen tus agentes de IA?",
        BUSINESS_TONES
      );
      break;
    }

    case "tone": {
      const toneInput = messageText.trim().toLowerCase();
      const toneMatch =
        BUSINESS_TONES.find((t) => t.id === toneInput) ??
        BUSINESS_TONES[parseInt(toneInput) - 1];

      const tone = toneMatch?.id ?? "profesional";
      await updateSession(supabase, phone, "description", {
        ...collected,
        tone,
      });

      await sendText(
        phone,
        `Perfecto! Último paso 🙌\n\n` +
          `Escribí una *descripción breve de tu negocio* ` +
          `(qué ofrecés, a quién le servís, qué te hace especial). ` +
          `En 2-3 oraciones está bien.`
      );
      break;
    }

    case "description": {
      const description = messageText.trim();
      const finalData = { ...collected, description };

      // Crear el negocio y los agent_configs
      const businessId = await createBusiness(phone, finalData);

      await updateSession(supabase, phone, "complete", finalData);

      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://elcrewai.com";
      await sendText(
        phone,
        `¡Listo! 🚀 *${finalData.name}* ya está configurado en el crew ai.\n\n` +
          `*Tus agentes:*\n` +
          `• 🧑‍💼 *Carmen* — Tu asistente ejecutiva (emails y agenda)\n` +
          `• 📱 *Marcos* — Tu Community Director (redes sociales)\n\n` +
          `Tenés *7 días de prueba gratis*. Después podés continuar con un plan mensual.\n\n` +
          `📊 *Dashboard:* ${appUrl}\n\n` +
          `En cualquier momento podés escribirme aquí si necesitás ayuda.`
      );

      // Log de onboarding completado
      const { createServiceClient: sc } = await import("./supabase/service");
      const db = sc();
      await db.from("activity_log").insert({
        business_id: businessId,
        agent_name: "carmen",
        action_type: "daily_summary",
        description: "Onboarding completado — negocio creado via WhatsApp",
        status: "completed",
      });
      break;
    }

    case "complete": {
      await sendText(
        phone,
        `¡Tu negocio ya está activo! Si querés hacer algún cambio, ` +
          `entrá al dashboard en ${process.env.NEXT_PUBLIC_APP_URL ?? "elcrewai.com"} 😊`
      );
      break;
    }
  }
}

async function updateSession(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  phone: string,
  nextStep: OnboardingStep,
  data: Record<string, string>
): Promise<void> {
  await supabase
    .from("onboarding_sessions")
    .update({
      step: nextStep,
      collected_data: data,
      updated_at: new Date().toISOString(),
    })
    .eq("phone_number", phone);
}

async function createBusiness(
  phone: string,
  data: {
    name?: string;
    type?: string;
    tone?: string;
    description?: string;
  }
): Promise<string> {
  const supabase = createServiceClient();

  const trialEndsAt = new Date();
  trialEndsAt.setDate(trialEndsAt.getDate() + 7);

  // El negocio se crea sin owner_id — el dueño lo vincula cuando hace login
  // owner_id se actualiza cuando el dueño se registra/loguea con el mismo número
  const { data: business, error } = await supabase
    .from("businesses")
    .insert({
      name: data.name ?? "Mi Negocio",
      type: data.type ?? "otro",
      tone: data.tone ?? "profesional",
      description: data.description ?? "",
      phone_whatsapp: phone,
      status: "trial",
      trial_ends_at: trialEndsAt.toISOString(),
      // owner_id se asigna null temporalmente — se vincula en el primer login
      owner_id: null, // se vincula cuando el dueño hace login
    })
    .select("id")
    .single();

  if (error || !business) throw new Error(`Error creando negocio: ${error?.message}`);

  // Crear agent_configs para Carmen y Marcos
  await supabase.from("agent_configs").insert([
    {
      business_id: business.id,
      agent_name: "carmen",
      is_active: false, // se activa al conectar Gmail
    },
    {
      business_id: business.id,
      agent_name: "marcos",
      is_active: false, // se activa al conectar Facebook
    },
  ]);

  return business.id as string;
}
