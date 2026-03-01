"use client";

import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Textarea } from "@/shared/components/ui/textarea";
import { Label } from "@/shared/components/ui/label";
import { IconCheck, IconX, IconLoader2 } from "@tabler/icons-react";
import { cn } from "@/shared/lib/utils";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { Case } from "@/shared/lib/types";

// ─── Execution Card ───────────────────────────────────────────────────────────

interface CaseExecutionCardProps {
  callCompleted: boolean;
  onCallToggle: (completed: boolean) => void;
  missedReason: string;
  onMissedReasonChange: (reason: string) => void;
  onReschedule: () => void;
}

export function CaseExecutionCard({
  callCompleted,
  onCallToggle,
  missedReason,
  onMissedReasonChange,
  onReschedule,
}: CaseExecutionCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ejecución</CardTitle>
        <CardDescription>Registra el resultado de la llamada</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            variant={callCompleted ? "default" : "outline"}
            className={cn("flex-1 gap-2", callCompleted && "bg-green-600 hover:bg-green-700")}
            onClick={() => onCallToggle(true)}
          >
            <IconCheck className="h-5 w-5" />
            Llamada realizada
          </Button>
          <Button
            variant={!callCompleted ? "destructive" : "outline"}
            className="flex-1 gap-2"
            onClick={() => onCallToggle(false)}
          >
            <IconX className="h-5 w-5" />
            No se realizó
          </Button>
        </div>

        {!callCompleted && (
          <div className="space-y-3 p-4 rounded-lg bg-red-50 dark:bg-red-950/30">
            <Label htmlFor="missedReason">Motivo (obligatorio)</Label>
            <Textarea
              id="missedReason"
              placeholder="Explica por qué no se pudo realizar la llamada..."
              value={missedReason}
              onChange={(e) => onMissedReasonChange(e.target.value)}
            />
            <Button variant="outline" onClick={onReschedule} disabled={!missedReason.trim()}>
              Re-agendar llamada
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Closure Card ─────────────────────────────────────────────────────────────

interface CaseClosureCardProps {
  report: string;
  onReportChange: (report: string) => void;
  canFinalize: boolean;
  isLoading: boolean;
  onFinalize: () => void;
}

export function CaseClosureCard({
  report,
  onReportChange,
  canFinalize,
  isLoading,
  onFinalize,
}: CaseClosureCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Cierre del Caso</CardTitle>
        <CardDescription>Completa el reporte para finalizar</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="report">Reporte de cierre</Label>
          <Textarea
            id="report"
            placeholder="Escribe un resumen detallado de la solución brindada al cliente..."
            value={report}
            onChange={(e) => onReportChange(e.target.value)}
            className="min-h-[150px]"
          />
        </div>
        <Button size="lg" className="w-full" disabled={!canFinalize || isLoading} onClick={onFinalize}>
          {isLoading ? (
            <>
              <IconLoader2 className="mr-2 h-5 w-5 animate-spin" />
              Finalizando...
            </>
          ) : (
            "Finalizar Caso"
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

// ─── Finalized Card ───────────────────────────────────────────────────────────

export function CaseFinalizedCard({ caseData }: { caseData: Case }) {
  return (
    <Card className="border-green-500 bg-green-50 dark:bg-green-950/30">
      <CardHeader>
        <CardTitle className="text-green-700 dark:text-green-400 flex items-center gap-2">
          <IconCheck className="h-6 w-6" />
          Caso Finalizado
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">{caseData.report}</p>
        {caseData.closedAt && (
          <p className="text-sm text-muted-foreground mt-4">
            Cerrado el {format(caseData.closedAt, "dd 'de' MMMM 'de' yyyy", { locale: es })}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
