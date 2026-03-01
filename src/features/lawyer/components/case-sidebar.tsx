"use client";

import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { IconAlertTriangle } from "@tabler/icons-react";
import { StatusBadge, PriorityBadge } from "@/features/shared/components";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { Case } from "@/shared/lib/types";

interface CaseSidebarProps {
  caseData: Case;
  onNeedHelp: () => void;
}

export function CaseSidebar({ caseData, onNeedHelp }: CaseSidebarProps) {
  return (
    <div className="space-y-4">
      {/* Help Button */}
      {caseData.status !== "finalizado" && !caseData.needsHelp && (
        <Button
          variant="outline"
          className="w-full gap-2 border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={onNeedHelp}
        >
          <IconAlertTriangle className="h-5 w-5" />
          Necesito Ayuda
        </Button>
      )}

      {caseData.needsHelp && (
        <Card className="border-red-500 bg-red-50 dark:bg-red-950/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-red-600">
              <IconAlertTriangle className="h-5 w-5" />
              <span className="font-medium">Ayuda solicitada</span>
            </div>
            <p className="text-sm text-red-600/80 mt-1">El Master ha sido notificado</p>
          </CardContent>
        </Card>
      )}

      {/* Case Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Resumen</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Creado</span>
            <span>{format(caseData.createdAt, "dd/MM/yyyy", { locale: es })}</span>
          </div>
          {caseData.receivedAt && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Recibido</span>
              <span>{format(caseData.receivedAt, "dd/MM/yyyy", { locale: es })}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Estado</span>
            <StatusBadge status={caseData.status} />
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Prioridad</span>
            <PriorityBadge priority={caseData.priority} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
