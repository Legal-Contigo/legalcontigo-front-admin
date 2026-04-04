"use client";

import { Check } from "lucide-react";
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
