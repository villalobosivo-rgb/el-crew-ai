/**
 * Onboarding vía Telegram — mismo flujo que WhatsApp
 * Usa tgSendText/tgSendOptions en lugar de sendText/sendList de Meta
 */
import { createServiceClient } from "./supabase/service";
import { tgSendText, tgSendOptions } from "./telegram";
import type { OnboardingStep } from "@/types";

const BUSINESS_TYPES = [
  { id: "restaurante", title: "1. Restaurante / cafetería" },
  { id: "salon",       title: "2. Salón de belleza / spa" },
  { id: "tienda",      title: "3. Tienda / comercio" },
  { id: "clinica",     title: "4. Clínica / consultorio" },
  { id: "inmobiliaria",title: "5. Inmobiliaria / bienes raíces" },
  { id: "otro",        title: "6. Otro tipo de negocio" },
];

const BUSINESS_TONES = [
  { id: "profesional", title: "1. Profesional y formal" },
  { id: "casual",      title: "2. Casual y amigable" },
  { id: "divertido",   title: "3. Divertido y energético" },
];

export async function handleTelegramOnboarding(
  chatId: number,
  identifier: string, // "tg:{chatId}"
  messageText: string
): Promise<void> {
  const supabase = createServiceClient();

  let { data: session } = await supabase
    .from("onboarding_sessions")
    .select("*")
    .eq("phone_number", identifier)
    .maybeSingle();

  if (!session) {
    const { data: newSession } = await supabase
      .from("onboarding_sessions")
      .insert({ phone_number: identifier, step: "start", collected_data: {} })
      .select()
      .single();
    session = newSession;

    await tgSendText(
      chatId,
      `¡Hola! 👋 Soy el asistente de *el crew ai*.\n\n` +
        `Vamos a configurar los agentes de IA para tu negocio. ` +
        `Son solo 4 preguntas rápidas.\n\n` +
        `¿Cuál es el *nombre de tu negocio*?`
    );
    return;
  }

  const currentStep = session.step as OnboardingStep;
  const collected = session.collected_data ?? {};

  switch (currentStep) {
    case "start": {
      const name = messageText.trim();
      await updateSession(supabase, identifier, "type", { ...collected, name });
      await tgSendOptions(
        chatId,
        `¡Perfecto, ${name}! 🎉`,
        "¿Cuál es el tipo de tu negocio?",
        BUSINESS_TYPES
      );
      break;
    }

    case "name":
    case "type": {
      const typeInput = messageText.trim().toLowerCase();
      const typeMatch =
        BUSINESS_TYPES.find((t) => t.id === typeInput) ??
        BUSINESS_TYPES[parseInt(typeInput) - 1];
      const businessType = typeMatch?.id ?? "otro";

      await updateSession(supabase, identifier, "tone", { ...collected, type: businessType });
      await tgSendOptions(
        chatId,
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

      await updateSession(supabase, identifier, "description", { ...collected, tone });
      await tgSendText(
        chatId,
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
      const businessId = await createBusiness(identifier, finalData);
      await updateSession(supabase, identifier, "complete", finalData);

      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://elcrewai.com";
      await tgSendText(
        chatId,
        `¡Listo! 🚀 *${finalData.name}* ya está configurado en el crew ai.\n\n` +
          `*Tus agentes:*\n` +
          `• 👩‍💼 *Carmen* — Asistente ejecutiva (emails y agenda)\n` +
          `• 🎨 *Marcos* — Community Director (redes sociales)\n\n` +
          `Tenés *7 días de prueba gratis*.\n\n` +
          `📊 *Dashboard:* ${appUrl}\n\n` +
          `_Nota: entrá al dashboard con tu email para conectar Gmail y redes sociales._`
      );

      // Log de onboarding completado
      const db = createServiceClient();
      await db.from("activity_log").insert({
        business_id: businessId,
        agent_name: "carmen",
        action_type: "daily_summary",
        description: "Onboarding completado vía Telegram",
        status: "completed",
      });
      break;
    }

    case "complete": {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://elcrewai.com";
      await tgSendText(
        chatId,
        `¡Tu negocio ya está activo! 😊\n\n` +
          `Para cambios o conectar integraciones, entrá al dashboard:\n${appUrl}`
      );
      break;
    }
  }
}

async function updateSession(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  identifier: string,
  nextStep: OnboardingStep,
  data: Record<string, string>
): Promise<void> {
  await supabase
    .from("onboarding_sessions")
    .update({ step: nextStep, collected_data: data, updated_at: new Date().toISOString() })
    .eq("phone_number", identifier);
}

async function createBusiness(
  identifier: string,
  data: { name?: string; type?: string; tone?: string; description?: string }
): Promise<string> {
  const supabase = createServiceClient();
  const trialEndsAt = new Date();
  trialEndsAt.setDate(trialEndsAt.getDate() + 7);

  const { data: business, error } = await supabase
    .from("businesses")
    .insert({
      name: data.name ?? "Mi Negocio",
      type: data.type ?? "otro",
      tone: data.tone ?? "profesional",
      description: data.description ?? "",
      phone_whatsapp: identifier, // "tg:{chatId}"
      status: "trial",
      trial_ends_at: trialEndsAt.toISOString(),
      owner_id: null, // se vincula cuando el dueño hace login en el dashboard
    })
    .select("id")
    .single();

  if (error || !business) throw new Error(`Error creando negocio: ${error?.message}`);

  await supabase.from("agent_configs").insert([
    { business_id: business.id, agent_name: "carmen", is_active: false },
    { business_id: business.id, agent_name: "marcos", is_active: false },
  ]);

  return business.id as string;
}
