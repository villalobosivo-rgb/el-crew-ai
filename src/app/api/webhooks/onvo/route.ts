import { NextRequest, NextResponse } from "next/server";
import { verifyOnvoSignature } from "@/lib/crypto";
import { createServiceClient } from "@/lib/supabase/service";
import { sendText } from "@/lib/meta-whatsapp";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();

  // Verificar firma de Onvo Pay
  const signature = req.headers.get("x-onvo-signature") ??
    req.headers.get("x-webhook-signature") ?? "";

  if (!verifyOnvoSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Firma inválida" }, { status: 403 });
  }

  const event = JSON.parse(rawBody) as {
    type: string;
    data: {
      customer_id?: string;
      loop_id?: string;
      payment_link?: string;
    };
  };

  const supabase = createServiceClient();

  switch (event.type) {
    case "payment.succeeded": {
      const { data: business } = await supabase
        .from("businesses")
        .update({ status: "active", updated_at: new Date().toISOString() })
        .eq("onvo_customer_id", event.data.customer_id)
        .select("phone_whatsapp, name")
        .single();

      if (business) {
        await sendText(
          business.phone_whatsapp,
          `✅ *¡Pago confirmado!* Gracias por confiar en el crew ai.\n\n` +
            `Tu negocio *${business.name}* está activo. ` +
            `Carmen y Marcos ya están trabajando por vos 🚀`
        );
      }
      break;
    }

    case "payment.failed": {
      const { data: business } = await supabase
        .from("businesses")
        .select("phone_whatsapp, name")
        .eq("onvo_customer_id", event.data.customer_id)
        .single();

      if (business) {
        const paymentLink = event.data.payment_link ?? process.env.NEXT_PUBLIC_APP_URL;
        await sendText(
          business.phone_whatsapp,
          `⚠️ *Hubo un problema con tu pago.*\n\n` +
            `Para mantener activos tus agentes, actualizá tu método de pago:\n${paymentLink}`
        );
      }
      break;
    }

    case "subscription.cancelled": {
      const { data: business } = await supabase
        .from("businesses")
        .update({ status: "paused", updated_at: new Date().toISOString() })
        .eq("onvo_loop_id", event.data.loop_id)
        .select("phone_whatsapp, name")
        .single();

      if (business) {
        await sendText(
          business.phone_whatsapp,
          `😔 *Tu suscripción fue cancelada.*\n\n` +
            `Los agentes de *${business.name}* están pausados.\n` +
            `Si querés reactivarlos, entrá a: ${process.env.NEXT_PUBLIC_APP_URL}/dashboard/settings`
        );
      }
      break;
    }

    case "subscription.paused": {
      await supabase
        .from("businesses")
        .update({ status: "paused", updated_at: new Date().toISOString() })
        .eq("onvo_loop_id", event.data.loop_id);
      break;
    }
  }

  return NextResponse.json({ received: true });
}
