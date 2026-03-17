import { NextRequest, NextResponse } from "next/server";
import { generateDailySummary, proposeEmailDraft, approveAndSendDraft } from "@/lib/agents/carmen";
import { createServiceClient } from "@/lib/supabase/service";

function validateN8nKey(req: NextRequest): boolean {
  const auth = req.headers.get("authorization");
  return auth === `Bearer ${process.env.N8N_API_KEY}`;
}

export async function POST(req: NextRequest) {
  if (!validateN8nKey(req)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await req.json() as {
    business_id?: string;
    action: "daily_summary" | "process_email" | "approve_draft" | "trial_reminder";
    thread_id?: string;
    activity_log_id?: string;
    instruction?: string;
  };

  const { business_id, action } = body;

  if (!business_id) {
    return NextResponse.json({ error: "business_id requerido" }, { status: 400 });
  }

  try {
    switch (action) {
      case "daily_summary":
        await generateDailySummary(business_id);
        break;

      case "process_email":
        if (!body.thread_id) {
          return NextResponse.json({ error: "thread_id requerido" }, { status: 400 });
        }
        await proposeEmailDraft(business_id, body.thread_id, body.instruction);
        break;

      case "approve_draft":
        if (!body.activity_log_id) {
          return NextResponse.json({ error: "activity_log_id requerido" }, { status: 400 });
        }
        await approveAndSendDraft(body.activity_log_id);
        break;

      case "trial_reminder": {
        const supabase = createServiceClient();
        const { data: biz } = await supabase
          .from("businesses")
          .select("phone_whatsapp, name, trial_ends_at")
          .eq("id", business_id)
          .single();

        if (biz) {
          const { sendText } = await import("@/lib/meta-whatsapp");
          const daysLeft = biz.trial_ends_at
            ? Math.ceil((new Date(biz.trial_ends_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
            : 0;
          await sendText(
            biz.phone_whatsapp,
            `⏰ *${biz.name}* — Tu período de prueba vence en *${daysLeft} día${daysLeft !== 1 ? "s" : ""}*.\n\n` +
              `Para mantener activos a Carmen y Marcos, activá tu suscripción:\n${process.env.NEXT_PUBLIC_APP_URL}/dashboard/settings`
          );
        }
        break;
      }

      default:
        return NextResponse.json({ error: "Acción no reconocida" }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(`Error en Carmen [${action}]:`, error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
