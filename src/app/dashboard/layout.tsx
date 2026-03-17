import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/Sidebar";
import { MobileNav } from "@/components/MobileNav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: business } = await supabase
    .from("businesses")
    .select("id, name, status, trial_ends_at")
    .eq("owner_id", user.id)
    .maybeSingle();

  const { data: agentConfigs } = business
    ? await supabase
        .from("agent_configs")
        .select("*")
        .eq("business_id", business.id)
    : { data: [] };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar — oculto en mobile, visible en md+ */}
      <div className="hidden md:flex md:shrink-0">
        <Sidebar
          agentConfigs={agentConfigs ?? []}
          businessName={business?.name}
        />
      </div>

      {/* Contenido principal */}
      <main className="flex-1 overflow-y-auto">
        {/* pb-20 en mobile para dejar espacio al bottom nav */}
        <div className="h-full p-4 pb-24 md:p-8 md:pb-8">{children}</div>
      </main>

      {/* Bottom nav — solo visible en mobile */}
      <MobileNav />
    </div>
  );
}
