import { AlertCircle, Clock } from "lucide-react";
import type { BusinessStatus } from "@/types";

interface SubscriptionBannerProps {
  status: BusinessStatus;
  trialEndsAt?: string | null;
}

export function SubscriptionBanner({ status, trialEndsAt }: SubscriptionBannerProps) {
  if (status === "active") return null;

  if (status === "trial" && trialEndsAt) {
    const daysLeft = Math.ceil(
      (new Date(trialEndsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );

    if (daysLeft > 3) return null;

    return (
      <div className="flex items-center gap-3 rounded-lg border border-yellow-600/30 bg-yellow-600/10 px-4 py-3 text-sm text-yellow-400 mb-6">
        <Clock className="h-4 w-4 shrink-0" />
        <span>
          Tu período de prueba vence en{" "}
          <strong>{daysLeft} día{daysLeft !== 1 ? "s" : ""}</strong>.{" "}
          <a href="/dashboard/settings" className="underline hover:no-underline">
            Activá tu suscripción
          </a>{" "}
          para no perder el servicio.
        </span>
      </div>
    );
  }

  if (status === "paused" || status === "cancelled") {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-red-400 mb-6">
        <AlertCircle className="h-4 w-4 shrink-0" />
        <span>
          Tus agentes están pausados.{" "}
          <a href="/dashboard/settings" className="underline hover:no-underline">
            Reactivá tu suscripción
          </a>{" "}
          para que Carmen y Marcos vuelvan a trabajar.
        </span>
      </div>
    );
  }

  return null;
}
