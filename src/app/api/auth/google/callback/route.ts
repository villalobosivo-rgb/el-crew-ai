import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";
import { encrypt } from "@/lib/crypto";
import { createServiceClient } from "@/lib/supabase/service";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const stateParam = req.nextUrl.searchParams.get("state");
  const error = req.nextUrl.searchParams.get("error");

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";

  if (error || !code || !stateParam) {
    return NextResponse.redirect(`${appUrl}/dashboard/business?gmail=error`);
  }

  let businessId: string;
  try {
    const state = JSON.parse(Buffer.from(stateParam, "base64").toString());
    businessId = state.businessId;
  } catch {
    return NextResponse.redirect(`${appUrl}/dashboard/business?gmail=error`);
  }

  try {
    const oauth2 = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    const { tokens } = await oauth2.getToken(code);
    oauth2.setCredentials(tokens);

    // Obtener email del dueño
    const oauth2Api = google.oauth2({ version: "v2", auth: oauth2 });
    const userInfo = await oauth2Api.userinfo.get();
    const email = userInfo.data.email ?? "";

    // Cifrar tokens antes de guardar
    const tokenPayload = JSON.stringify({
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expiry_date: tokens.expiry_date,
    });
    const encryptedTokens = encrypt(tokenPayload);

    // Guardar en agent_configs de Carmen
    const supabase = createServiceClient();
    await supabase
      .from("agent_configs")
      .update({
        gmail_token: { ciphertext: encryptedTokens },
        gmail_email: email,
        is_active: true,
        updated_at: new Date().toISOString(),
      })
      .eq("business_id", businessId)
      .eq("agent_name", "carmen");

    return NextResponse.redirect(`${appUrl}/dashboard/business?gmail=connected`);
  } catch (err) {
    console.error("Error en callback Google OAuth:", err);
    return NextResponse.redirect(`${appUrl}/dashboard/business?gmail=error`);
  }
}
