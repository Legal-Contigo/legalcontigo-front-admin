"use client";

import * as React from "react";
import { UserCheck } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import type { LawyerOption } from "@/shared/hooks/use-api-lawyer-options";
import {
  CaseDetailAssignmentDialog,
  type CaseDetailAssignmentFormValues,
} from "./case-detail-assignment-dialog";

interface DisplayedLawyerSummary {
  id: string;
  name: string;
  identification: string | null;
  isOnDuty: boolean;
}

interface CaseDetailLawyerCardProps {
  lawyer: DisplayedLawyerSummary | null;
  initialLawyerId: string;
  lawyers: LawyerOption[];
  lawyersLoading: boolean;
  assignPending: boolean;
  onAssignSubmit: (values: CaseDetailAssignmentFormValues) => Promise<boolean>;
}

export function CaseDetailLawyerCard({
  lawyer,
  initialLawyerId,
  lawyers,
  lawyersLoading,
  assignPending,
  onAssignSubmit,
}: CaseDetailLawyerCardProps) {
  const [assignmentOpen, setAssignmentOpen] = React.useState(false);
  const actionLabel = lawyer ? "Cambiar" : "Asignar";

  return (
    <>
      <div className="rounded-xl border border-border/50 bg-card p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-info/10 text-info">
            <UserCheck className="h-5 w-5" />
          </div>

          <Button size="sm" onClick={() => setAssignmentOpen(true)} className="bg-petroleo hover:bg-petroleo/90">
            {actionLabel}
          </Button>
        </div>

        <div className="mt-3 min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Abogado</p>
          <p className="mt-0.5 truncate text-sm font-semibold text-foreground">
            {lawyer?.name ?? "Sin abogado asignado"}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            CI: {lawyer?.identification ?? "—"}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            {lawyer
              ? lawyer.isOnDuty
                ? "Guardia activa actualmente."
                : "Sin guardia activa en este momento."
              : "Asigne un abogado para iniciar la gestión legal del caso."}
          </p>
        </div>
      </div>

      <CaseDetailAssignmentDialog
        open={assignmentOpen}
        onOpenChange={setAssignmentOpen}
        currentLawyerName={lawyer?.name ?? null}
        initialLawyerId={initialLawyerId}
        lawyers={lawyers}
        lawyersLoading={lawyersLoading}
        isPending={assignPending}
        onSubmit={onAssignSubmit}
      />
    </>
  );
}