"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { PriorityBadge, StatusBadge } from "@/features/shared/components";
import type { ClientCaseHistoryMock } from "@/features/admin/clients/types/client-detail";

interface ClientProfileCasesTabProps {
  cases: ClientCaseHistoryMock[];
}

function formatDate(value: string | null) {
  if (!value) return "No disponible";
  return new Date(value).toLocaleDateString("es-VE", { year: "numeric", month: "short", day: "numeric" });
}

const STATUS_BORDER_MAP: Record<string, string> = {
  por_asignar: "border-l-warning",
  asignado: "border-l-info",
  recibido: "border-l-petroleo dark:border-l-primary",
  en_llamada: "border-l-gold-dark",
  finalizado: "border-l-success",
  cancelado: "border-l-destructive",
  rechazado: "border-l-destructive",
  transferido: "border-l-info",
  enviar_presupuesto: "border-l-warning",
  en_espera_aprobacion: "border-l-gold-dark",
  en_ejecucion: "border-l-petroleo dark:border-l-primary",
};

export function ClientProfileCasesTab({ cases }: ClientProfileCasesTabProps) {
  if (cases.length === 0) {
    return <p className="text-sm text-muted-foreground py-8 text-center">Sin casos registrados.</p>;
  }

  return (
    <div className="space-y-3">
      {cases.map((item) => (
        <div
          key={item.id}
          className={`rounded-xl border border-border/50 bg-card p-4 shadow-sm border-l-4 ${STATUS_BORDER_MAP[item.status] ?? "border-l-border"} hover:shadow-md transition-shadow`}
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-foreground">{item.id}</p>
                <Badge variant="outline" className="capitalize text-xs">{item.subject}</Badge>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2">{item.summary}</p>
              <p className="text-xs text-muted-foreground">Asignado a {item.lawyerName}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <StatusBadge status={item.status} />
              <PriorityBadge priority={item.priority} />
              {item.caseId ? (
                <Button variant="ghost" size="sm" asChild>
                  <Link href={`/admin/cases/${item.caseId}`}>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              ) : (
                <Button variant="ghost" size="sm" disabled>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          </div>
          <div className="mt-2.5 flex gap-4 text-xs text-muted-foreground">
            <span>Creado: {formatDate(item.createdAt)}</span>
            <span>Actualizado: {formatDate(item.updatedAt)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
