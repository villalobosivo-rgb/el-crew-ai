import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { approveAndSendDraft } from "@/lib/agents/carmen";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";

  if (!token) {
    return NextResponse.redirect(`${appUrl}/dashboard/activity?approval=invalid`);
  }

  const supabase = createServiceClient();

  const { data: entry } = await supabase
    .from("activity_log")
    .select("*")
    .eq("approval_token", token)
    .eq("status", "pending_approval")
    .maybeSingle();

  if (!entry) {
    return NextResponse.redirect(`${appUrl}/dashboard/activity?approval=expired`);
  }

  try {
    if (entry.agent_name === "carmen" && entry.action_type === "email_draft") {
      await approveAndSendDraft(entry.id);
    } else {
      // Aprobación genérica — marcar como completado
      await supabase
        .from("activity_log")
        .update({
          status: "completed",
          approved_at: new Date().toISOString(),
          approval_token: null,
        })
        .eq("id", entry.id);
    }

    return NextResponse.redirect(`${appUrl}/dashboard/activity?approval=success`);
  } catch (err) {
    console.error("Error procesando aprobación:", err);
    return NextResponse.redirect(`${appUrl}/dashboard/activity?approval=error`);
  }
}
