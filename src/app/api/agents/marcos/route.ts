import { NextRequest, NextResponse } from "next/server";
import {
  generateWeeklyCalendar,
  publishPost,
  generateWeeklyReport,
} from "@/lib/agents/marcos";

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
    action: "generate_calendar" | "publish_post" | "weekly_report";
    calendar_id?: string;
    post_index?: number;
  };

  const { business_id, action } = body;

  if (!business_id) {
    return NextResponse.json({ error: "business_id requerido" }, { status: 400 });
  }

  try {
    switch (action) {
      case "generate_calendar":
        await generateWeeklyCalendar(business_id);
        break;

      case "publish_post":
        if (!body.calendar_id || body.post_index === undefined) {
          return NextResponse.json(
            { error: "calendar_id y post_index requeridos" },
            { status: 400 }
          );
        }
        await publishPost(business_id, body.calendar_id, body.post_index);
        break;

      case "weekly_report":
        await generateWeeklyReport(business_id);
        break;

      default:
        return NextResponse.json({ error: "Acción no reconocida" }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(`Error en Marcos [${action}]:`, error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
