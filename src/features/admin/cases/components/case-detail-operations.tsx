"use client";

import * as React from "react";
import { Ban, Settings2 } from "lucide-react";
import { DeleteConfirmDialog } from "@/features/admin/shared/components";
import { Button } from "@/shared/components/ui/button";
import type { ApiSubject } from "@/shared/lib/api/types";
import type { CaseStatus, Priority } from "@/shared/lib/types";
import {
  CaseDetailSettingsDialog,
  type CaseDetailSettingsFormValues,
} from "./case-detail-settings-dialog";

interface CaseDetailOperationsProps {
  caseCode: string;
  initialSubjectId: string;
  subjects: ApiSubject[];
  initialPriority: Priority;
  initialDescription: string;
  onSettingsSubmit: (values: CaseDetailSettingsFormValues) => Promise<boolean>;
  settingsPending: boolean;
  status: CaseStatus | null;
  onCancelCase: () => Promise<boolean>;
  cancelPending: boolean;
}

export function CaseDetailOperations({
  caseCode,
  initialSubjectId,
  subjects,
  initialPriority,
  initialDescription,
  onSettingsSubmit,
  settingsPending,
  status,
  onCancelCase,
  cancelPending,
}: CaseDetailOperationsProps) {
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [cancelOpen, setCancelOpen] = React.useState(false);

  const canCancel = status !== "cancelado" && status !== "finalizado";

  async function handleCancelConfirm() {
    const success = await onCancelCase();
    if (success) {
      setCancelOpen(false);
    }
  }

  return (
    <>
      <div className="w-full rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm dark:border-border/50 dark:bg-background/60 lg:max-w-sm">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/70 dark:text-muted-foreground">
          Operaciones
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => setSettingsOpen(true)}>
            <Settings2 className="mr-2 h-4 w-4" />
            Ajustes
          </Button>

          <Button
            variant="destructive"
            size="sm"
            onClick={() => setCancelOpen(true)}
            disabled={!canCancel || cancelPending}
          >
            <Ban className="mr-2 h-4 w-4" />
            Cancelar
          </Button>
        </div>

        {!canCancel ? (
          <p className="mt-2 text-[11px] leading-relaxed text-white/70 dark:text-muted-foreground">
            Este caso ya se encuentra {status === "cancelado" ? "cancelado" : "finalizado"}.
          </p>
        ) : (
          null
        )}
      </div>

      <CaseDetailSettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        initialSubjectId={initialSubjectId}
        subjects={subjects}
        initialPriority={initialPriority}
        initialDescription={initialDescription}
        isPending={settingsPending}
        onSubmit={onSettingsSubmit}
      />

      <DeleteConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancelar caso"
        warning="Esta acción cambia el estado del caso a cancelado y lo saca del flujo operativo visible."
        confirmLabel="Cancelar caso"
        onConfirm={handleCancelConfirm}
        isPending={cancelPending}
      >
        El caso <span className="font-semibold text-foreground">{caseCode}</span> se marcará como cancelado.
      </DeleteConfirmDialog>
    </>
  );
}