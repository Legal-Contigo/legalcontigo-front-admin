"use client";

import Link from "next/link";
import { CreditCard, ReceiptText, WalletCards } from "lucide-react";
import { PortalHeroBanner } from "@/features/shared/components";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useLawyerEstimatesList } from "@/shared/hooks/use-estimates";
import { formatBsCurrency } from "@/shared/lib/currency";
import type { EstimateStatus } from "@/shared/lib/api/types";

const estimateStatusMap: Record<EstimateStatus, string> = {
  1: "Pendiente",
  2: "Rechazado",
  3: "Aceptado",
};

function LawyerEstimatesSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-9 w-64" />
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index}>
            <CardHeader className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-24" />
            </CardHeader>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardHeader className="space-y-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-6 w-40" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function LawyerEstimatesPage() {
  const { data, error, isLoading } = useLawyerEstimatesList({ per_page: 20 });
  const estimates = data?.data ?? [];

  if (isLoading) {
    return <LawyerEstimatesSkeleton />;
  }

  const pending = estimates.filter((item) => item.status === 1).length;
  const accepted = estimates.filter((item) => item.status === 3).length;
  const rejected = estimates.filter((item) => item.status === 2).length;

  return (
    <div className="space-y-6">
      <PortalHeroBanner
        eyebrow="Abogado"
        title="Presupuestos asignados"
        description="Seguimiento rápido de presupuestos vinculados a casos, con visibilidad del estado y acceso directo al detalle de cada documento."
        metrics={[
          {
            label: "Total",
            value: String(estimates.length),
            icon: <WalletCards className="h-4 w-4" />,
            helper: "Documentos visibles",
          },
          {
            label: "Pendientes",
            value: String(pending),
            icon: <ReceiptText className="h-4 w-4" />,
            helper: "A la espera de respuesta",
          },
          {
            label: "Aceptados",
            value: String(accepted),
            icon: <CreditCard className="h-4 w-4" />,
            helper: "Aprobados por cliente",
          },
          {
            label: "Rechazados",
            value: String(rejected),
            helper: "Cerrados sin aprobación",
          },
        ]}
      />

      {error ? (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="py-6 text-sm text-destructive">
            No fue posible cargar los presupuestos asignados.
          </CardContent>
        </Card>
      ) : null}

      {!estimates.length ? (
        <Card className="overflow-hidden border-dashed border-border/70 bg-muted/20">
          <CardContent className="py-14 text-center text-sm leading-6 text-muted-foreground">
            Aún no hay presupuestos asignados.
          </CardContent>
        </Card>
      ) : (
        <section className="grid gap-4 xl:grid-cols-2">
          {estimates.map((estimate) => {
            const lawyerName = typeof estimate.lawyer === "string"
              ? estimate.lawyer
              : estimate.lawyer?.name ?? `${estimate.lawyer?.first_names ?? ""} ${estimate.lawyer?.last_names ?? ""}`.trim();

            return (
              <Card key={estimate.id} className="overflow-hidden rounded-3xl border border-border/70 bg-card/95 shadow-sm">
                <CardHeader className="gap-4 border-b border-border/60 bg-muted/20 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <CardDescription>{estimate.code}</CardDescription>
                    <CardTitle className="text-xl">{estimate.subject}</CardTitle>
                  </div>
                  <Badge variant="outline">{estimateStatusMap[estimate.status] ?? "Desconocido"}</Badge>
                </CardHeader>
                <CardContent className="space-y-5 p-6">
                  <p className="text-sm leading-6 text-muted-foreground">
                    {estimate.description ?? "Sin descripción disponible."}
                  </p>
                  <div className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
                    <div className="rounded-2xl border border-border/60 bg-muted/15 p-4">
                      <dt className="font-medium text-foreground">Monto</dt>
                      <dd className="mt-2">{formatBsCurrency(estimate.amount)}</dd>
                    </div>
                    <div className="rounded-2xl border border-border/60 bg-muted/15 p-4">
                      <dt className="font-medium text-foreground">Abogado</dt>
                      <dd className="mt-2">{lawyerName || "Sin abogado visible"}</dd>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <Button asChild variant="outline">
                      <Link href={`/lawyer/estimates/${estimate.id}`}>Ver detalle</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </section>
      )}
    </div>
  );
}