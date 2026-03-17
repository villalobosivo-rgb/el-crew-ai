import { createClient } from "@supabase/supabase-js";

// Cliente con service_role — bypasa RLS.
// SOLO usar en rutas de API de webhooks (WhatsApp, Onvo).
// Siempre filtrar por business_id explícito.
export function createServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}
