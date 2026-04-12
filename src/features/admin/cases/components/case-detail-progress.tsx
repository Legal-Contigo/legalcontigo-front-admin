"use client";

import { Ban, Check } from "lucide-react";
import { StatusBadge } from "@/features/shared/components";
import { cn } from "@/shared/lib/utils";
import {
  mapApiStatusToUi,
} from "@/features/admin/cases/lib/case-api-mappers";

const PROGRESS_STEPS = [
  { key: "por_asignar", label: "Pendiente", order: 1 },
  { key: "asignado", label: "Asignado", order: 2 },
  { key: "recibido", label: "Recibido", order: 3 },
  { key: "en_llamada", label: "En llamada", order: 4 },
  { key: "finalizado", label: "Finalizado", order: 5 },
] as const;

interface CaseDetailProgressProps {
  displayedStatus: string | null;
}

export function CaseDetailProgress({ displayedStatus }: CaseDetailProgressProps) {
  const uiStatus = mapApiStatusToUi(displayedStatus);

  if (uiStatus === "cancelado") {
    return (
      <div className="rounded-xl border border-rose-200/70 bg-rose-50/80 p-4 shadow-sm dark:border-rose-500/20 dark:bg-rose-500/10">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500 text-white">
            <Ban className="h-4 w-4" />
          </div>
          <div className="space-y-2">
            <StatusBadge status="cancelado" />
            <p className="text-sm font-semibold text-rose-950 dark:text-rose-100">Caso fuera del flujo operativo</p>
            <p className="text-xs leading-relaxed text-rose-900/80 dark:text-rose-200/80">
              El caso fue cancelado. La vista conserva la información y el historial solo como referencia.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (uiStatus && !PROGRESS_STEPS.some((step) => step.key === uiStatus)) {
    return (
      <div className="rounded-xl border border-border/50 bg-card p-4 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
            {PROGRESS_STEPS.length + 1}
          </div>
          <div className="space-y-2">
            <StatusBadge status={uiStatus} />
            <p className="text-sm font-semibold text-foreground">Estado especial</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Este caso está fuera del flujo principal de avance mostrado en la barra de progreso.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const currentOrder = PROGRESS_STEPS.find((s) => s.key === uiStatus)?.order ?? 0;

  return (
    <div className="rounded-xl border border-border/50 bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between gap-1">
        {PROGRESS_STEPS.map((step, index) => {
          const isCompleted = currentOrder > step.order;
          const isCurrent = currentOrder === step.order;
          const isUpcoming = currentOrder < step.order;

          return (
            <div key={step.key} className="flex flex-1 items-center">
              <div className="flex flex-col items-center gap-1.5 flex-1">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-all",
                    isCompleted && "border-success bg-success text-white",
                    isCurrent && "border-petroleo bg-petroleo text-white dark:border-primary dark:bg-primary dark:text-primary-foreground scale-110 shadow-md",
                    isUpcoming && "border-border bg-muted text-muted-foreground",
                  )}
                >
                  {isCompleted ? <Check className="h-4 w-4" /> : step.order}
                </div>
                <span
                  className={cn(
                    "text-[10px] font-medium text-center leading-tight sm:text-xs",
                    isCurrent && "text-petroleo dark:text-primary font-semibold",
                    isCompleted && "text-success",
                    isUpcoming && "text-muted-foreground",
                  )}
                >
                  {step.label}
                </span>
              </div>
              {index < PROGRESS_STEPS.length - 1 && (
                <div
                  className={cn(
                    "h-0.5 flex-1 -mt-4 mx-1 rounded-full transition-all",
                    currentOrder > step.order + 1 ? "bg-success" :
                    currentOrder > step.order ? "bg-gradient-to-r from-success to-border" :
                    "bg-border",
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
