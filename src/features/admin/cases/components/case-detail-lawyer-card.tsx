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
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-info/10 text-info">
            <UserCheck className="h-5 w-5" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Abogado</p>
            <p className="mt-0.5 truncate text-sm font-medium text-foreground">
              {lawyer?.name ?? "Sin abogado asignado"}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {lawyer
                ? `CI: ${lawyer.identification ?? "—"} · ${lawyer.isOnDuty ? "En guardia" : "Sin guardia"}`
                : "Disponible para asignación"}
            </p>
          </div>

          <Button
            size="sm"
            onClick={() => setAssignmentOpen(true)}
            className="shrink-0 bg-petroleo hover:bg-petroleo/90"
          >
            {actionLabel}
          </Button>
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