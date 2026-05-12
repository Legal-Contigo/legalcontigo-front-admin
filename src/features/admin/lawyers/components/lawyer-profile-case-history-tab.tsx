"use client";

import { Badge } from "@/shared/components/ui/badge";
import type { ApiLawyerCaseHistory } from "@/shared/lib/api/types";

interface LawyerProfileCaseHistoryTabProps {
  cases: ApiLawyerCaseHistory[];
  casesUnavailable: boolean;
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("es-VE", { year: "numeric", month: "short", day: "numeric" });
}

export function LawyerProfileCaseHistoryTab({ cases, casesUnavailable }: LawyerProfileCaseHistoryTabProps) {
  if (casesUnavailable) {
    return <p className="py-8 text-center text-sm text-muted-foreground">No se pudo cargar el historial de casos del abogado.</p>;
  }

  if (cases.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">Sin historial de asignaciones registradas.</p>;
  }

  return (
    <div className="space-y-3">
      {cases.map((item) => {
        const isCurrent = !item.until;

        return (
          <div key={item.id} className="rounded-xl border border-border/50 border-l-4 border-l-petroleo bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-foreground">{item.case.code ?? `Caso #${item.case.id}`}</p>
                  <Badge variant={isCurrent ? "default" : "outline"}>{isCurrent ? "Actual" : "Cerrado"}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">Asignado desde {formatDate(item.since)} hasta {formatDate(item.until)}</p>
                <p className="text-xs text-muted-foreground">Registrado por {item.created_by ?? "sistema"} el {formatDate(item.created_at)}</p>
              </div>
              <Badge variant="secondary">{item.lawyer.code_inpre ?? "Sin INPRE"}</Badge>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{item.observations ?? "Sin observaciones registradas."}</p>
          </div>
        );
      })}
    </div>
  );
}