"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Calendar,
  Activity,
  Settings,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import type { AgentConfig } from "@/types";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Inicio" },
  { href: "/dashboard/business", icon: Building2, label: "Mi Negocio" },
  { href: "/dashboard/calendar", icon: Calendar, label: "Calendario" },
  { href: "/dashboard/activity", icon: Activity, label: "Actividad" },
  { href: "/dashboard/settings", icon: Settings, label: "Configuración" },
];

interface SidebarProps {
  agentConfigs?: AgentConfig[];
  businessName?: string;
}

export function Sidebar({ agentConfigs, businessName }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const carmen = agentConfigs?.find((a) => a.agent_name === "carmen");
  const marcos = agentConfigs?.find((a) => a.agent_name === "marcos");

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <aside className="flex h-full w-60 flex-col border-r border-border bg-card">
      {/* Logo */}
      <div className="flex h-16 items-center px-6">
        <span className="text-xl font-bold text-primary">el crew ai</span>
      </div>

      {/* Nombre del negocio */}
      {businessName && (
        <div className="px-6 pb-4">
          <p className="truncate text-xs text-muted-foreground">{businessName}</p>
        </div>
      )}

      {/* Navegación */}
      <nav className="flex-1 space-y-1 px-3">
        {navItems.map((item) => {
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Estado de agentes */}
      <div className="border-t border-border px-6 py-4 space-y-2">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
          Agentes
        </p>
        <AgentStatus name="Carmen" active={carmen?.is_active ?? false} />
        <AgentStatus name="Marcos" active={marcos?.is_active ?? false} />
      </div>

      {/* Logout */}
      <div className="border-t border-border p-3">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}

function AgentStatus({ name, active }: { name: string; active: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-muted-foreground">{name}</span>
      <span
        className={cn(
          "flex items-center gap-1.5 text-xs font-medium",
          active ? "text-primary" : "text-muted-foreground"
        )}
      >
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            active ? "bg-primary animate-pulse" : "bg-muted-foreground"
          )}
        />
        {active ? "Activo" : "Inactivo"}
      </span>
    </div>
  );
}
