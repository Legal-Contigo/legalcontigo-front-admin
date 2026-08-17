"use client";

import { Badge } from "@/shared/components/ui/badge";
import type { ApiEstimate } from "@/shared/lib/api/types";
import { formatBsCurrency } from "@/shared/lib/currency";

interface LawyerProfileEstimatesTabProps {
  estimates: ApiEstimate[];
  estimatesUnavailable: boolean;
}

const STATUS_MAP: Record<number, { label: string; variant: "default" | "secondary" | "outline" }> = {
  1: { label: "Pendiente", variant: "outline" },
  2: { label: "Rechazado", variant: "secondary" },
  3: { label: "Aceptado", variant: "default" },
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("es-VE", { year: "numeric", month: "short", day: "numeric" });
}

export function LawyerProfileEstimatesTab({ estimates, estimatesUnavailable }: LawyerProfileEstimatesTabProps) {
  if (estimatesUnavailable) {
    return <p className="py-8 text-center text-sm text-muted-foreground">No se pudieron cargar los presupuestos del abogado.</p>;
  }

  if (estimates.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">Sin presupuestos registrados.</p>;
  }

  return (
    <div className="space-y-3">
      {estimates.map((estimate) => {
        const status = STATUS_MAP[estimate.status] ?? { label: "Desconocido", variant: "outline" as const };

        return (
          <div key={estimate.id} className="rounded-xl border border-border/50 bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-foreground">{estimate.code}</p>
                  <Badge variant={status.variant}>{status.label}</Badge>
                  <Badge variant="secondary">{estimate.subject}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">Caso origen: {estimate.come_from_case ?? "Sin caso asociado"}</p>
                <p className="text-xs text-muted-foreground">Emitido el {formatDate(estimate.created_at || estimate.date)}</p>
              </div>
              <span className="text-lg font-bold text-foreground">
                {formatBsCurrency(estimate.amount, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{estimate.description ?? "Sin descripción registrada."}</p>
          </div>
        );
      })}
    </div>
  );
}