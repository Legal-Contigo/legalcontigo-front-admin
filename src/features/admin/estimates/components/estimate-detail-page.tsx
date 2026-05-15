"use client";

import Link from "next/link";
import { ArrowLeft, ClipboardList } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Separator } from "@/shared/components/ui/separator";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { useAcceptEstimate, useEstimateDetail, useRejectEstimate } from "@/shared/hooks/use-estimates";
import type { ApiEstimateDetail, EstimateStatus } from "@/shared/lib/api/types";
import { formatBsCurrency, formatExchangeRate } from "@/shared/lib/currency";

interface EstimateDetailPageProps {
  estimateId: string;
  backHref?: string;
  caseHrefBase?: string;
  allowDecisionActions?: boolean;
  showItemBreakdown?: boolean;
}

const STATUS_MAP: Record<EstimateStatus, { label: string; variant: "default" | "secondary" | "outline" }> = {
  1: { label: "Pendiente", variant: "outline" },
  2: { label: "Rechazado", variant: "secondary" },
  3: { label: "Aceptado", variant: "default" },
};

function EstimateDetailSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
      <Skeleton className="h-48 w-full rounded-xl" />
    </div>
  );
}

function EstimateHeader({ estimate }: { estimate: ApiEstimateDetail }) {
  const status = STATUS_MAP[estimate.status] ?? { label: "Desconocido", variant: "outline" as const };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-petroleo/10">
          <ClipboardList className="h-5 w-5 text-petroleo" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-petroleo sm:text-2xl">
            Presupuesto {estimate.code}
          </h1>
          <p className="text-sm text-muted-foreground">{estimate.subject}</p>
        </div>
      </div>
      <Badge variant={status.variant}>{status.label}</Badge>
    </div>
  );
}

function EstimateSummaryCards({
  estimate,
  showItemBreakdown,
}: {
  estimate: ApiEstimateDetail;
  showItemBreakdown: boolean;
}) {
  if (!showItemBreakdown) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Monto total</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-bold text-petroleo">{formatBsCurrency(estimate.amount)}</span>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Monto (Bs.)</CardTitle>
        </CardHeader>
        <CardContent>
          <span className="text-xl font-bold">{formatBsCurrency(estimate.amount)}</span>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Tasa de Cambio</CardTitle>
        </CardHeader>
        <CardContent>
          <span className="text-xl font-bold">{formatExchangeRate(estimate.currency)}</span>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Fecha de tasa</CardTitle>
        </CardHeader>
        <CardContent>
          <span className="text-xl font-bold">{estimate.currency_date ?? "—"}</span>
        </CardContent>
      </Card>
    </div>
  );
}

function EstimateInfoCard({ estimate, caseHrefBase }: { estimate: ApiEstimateDetail; caseHrefBase: string }) {
  const lawyer = estimate.lawyer;
  const lawyerName = lawyer
    ? lawyer.name ?? `${lawyer.first_names ?? ""} ${lawyer.last_names ?? ""}`.trim()
    : "—";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Información General</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Abogado</dt>
            <dd className="font-medium">{lawyerName}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Materia</dt>
            <dd className="font-medium">{estimate.subject}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Caso Origen</dt>
            <dd className="font-medium">
              {estimate.come_from_case ? (
                <Link
                  href={`${caseHrefBase}/${estimate.come_from_case.id}`}
                  className="text-petroleo underline-offset-4 hover:underline"
                >
                  {estimate.come_from_case.code}
                </Link>
              ) : (
                "—"
              )}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Caso Generado</dt>
            <dd className="font-medium">
              {estimate.belong_to_case ? (
                <Link
                  href={`${caseHrefBase}/${estimate.belong_to_case.id}`}
                  className="text-petroleo underline-offset-4 hover:underline"
                >
                  {estimate.belong_to_case.code}
                </Link>
              ) : (
                "—"
              )}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-muted-foreground">Descripción</dt>
            <dd className="font-medium">{estimate.description ?? "Sin descripción"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Fecha de Creación</dt>
            <dd className="font-medium">
              {new Date(estimate.created_at).toLocaleDateString("es-VE", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}

function EstimateItemsTable({ items }: { items: ApiEstimateDetail["items"] }) {
  if (!items || items.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Items / Servicios</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No hay items registrados.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Items / Servicios</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Servicio</TableHead>
              <TableHead className="text-right">Cantidad</TableHead>
              <TableHead className="text-right">Monto</TableHead>
              <TableHead>Descripción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.service_name}</TableCell>
                <TableCell className="text-right">{item.quantity}</TableCell>
                <TableCell className="text-right font-semibold">{formatBsCurrency(item.amount)}</TableCell>
                <TableCell className="text-muted-foreground">{item.description ?? "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function EstimateDetailPage({
  estimateId,
  backHref = "/admin/finance/estimates",
  caseHrefBase = "/admin/cases",
  allowDecisionActions = false,
  showItemBreakdown = true,
}: EstimateDetailPageProps) {
  const { data, isLoading, error } = useEstimateDetail(estimateId);
  const acceptEstimateMutation = useAcceptEstimate();
  const rejectEstimateMutation = useRejectEstimate();

  if (isLoading) return <EstimateDetailSkeleton />;

  if (error || !data?.data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-start gap-4 py-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-petroleo/10">
            <ClipboardList className="h-6 w-6 text-petroleo" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">No se pudo cargar el presupuesto</h2>
            <p className="text-sm text-muted-foreground">
              Verifica la sesión o la disponibilidad del endpoint.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href={backHref}>Volver a presupuestos</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const estimate = data.data;
  const canDecide = allowDecisionActions && estimate.status === 1;

  async function handleAccept() {
    try {
      await acceptEstimateMutation.mutateAsync(estimateId);
      toast.success("Presupuesto aceptado correctamente");
    } catch (actionError) {
      toast.error(actionError instanceof Error ? actionError.message : "No se pudo aceptar el presupuesto.");
    }
  }

  async function handleReject() {
    try {
      await rejectEstimateMutation.mutateAsync(estimateId);
      toast.success("Presupuesto rechazado correctamente");
    } catch (actionError) {
      toast.error(actionError instanceof Error ? actionError.message : "No se pudo rechazar el presupuesto.");
    }
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link href={backHref}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a presupuestos
          </Link>
        </Button>
        {canDecide ? (
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              variant="outline"
              onClick={handleReject}
              disabled={acceptEstimateMutation.isPending || rejectEstimateMutation.isPending}
            >
              Rechazar presupuesto
            </Button>
            <Button
              onClick={handleAccept}
              disabled={acceptEstimateMutation.isPending || rejectEstimateMutation.isPending}
              className="bg-petroleo hover:bg-petroleo/90"
            >
              Aceptar presupuesto
            </Button>
          </div>
        ) : null}
      </div>

      <EstimateHeader estimate={estimate} />
      <Separator />
      <EstimateSummaryCards estimate={estimate} showItemBreakdown={showItemBreakdown} />
      <EstimateInfoCard estimate={estimate} caseHrefBase={caseHrefBase} />
      {showItemBreakdown ? <EstimateItemsTable items={estimate.items} /> : null}
    </div>
  );
}
