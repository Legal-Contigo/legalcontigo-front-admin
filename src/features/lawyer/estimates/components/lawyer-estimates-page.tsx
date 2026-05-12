"use client";

import Link from "next/link";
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
  2: "En proceso",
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

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Presupuestos</h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Presupuestos asignados al abogado para seguimiento y consulta.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total</CardDescription>
            <CardTitle className="text-3xl">{estimates.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pendientes</CardDescription>
            <CardTitle className="text-3xl">{pending}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Aceptados</CardDescription>
            <CardTitle className="text-3xl">{accepted}</CardTitle>
          </CardHeader>
        </Card>
      </section>

      {error ? (
        <Card className="border-destructive/40">
          <CardContent className="py-6 text-sm text-destructive">
            No pudimos cargar los presupuestos asignados.
          </CardContent>
        </Card>
      ) : null}

      {!estimates.length ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            Todavía no tenés presupuestos asignados.
          </CardContent>
        </Card>
      ) : (
        <section className="grid gap-4 xl:grid-cols-2">
          {estimates.map((estimate) => {
            const lawyerName = typeof estimate.lawyer === "string"
              ? estimate.lawyer
              : estimate.lawyer?.name ?? `${estimate.lawyer?.first_names ?? ""} ${estimate.lawyer?.last_names ?? ""}`.trim();

            return (
              <Card key={estimate.id}>
                <CardHeader className="gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <CardDescription>{estimate.code}</CardDescription>
                    <CardTitle className="text-xl">{estimate.subject}</CardTitle>
                  </div>
                  <Badge variant="outline">{estimateStatusMap[estimate.status] ?? "Desconocido"}</Badge>
                </CardHeader>
                <CardContent className="space-y-5">
                  <p className="text-sm leading-6 text-muted-foreground">
                    {estimate.description ?? "Sin descripción disponible."}
                  </p>
                  <dl className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
                    <div>
                      <dt className="font-medium text-foreground">Monto</dt>
                      <dd>{formatBsCurrency(estimate.amount)}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-foreground">Abogado</dt>
                      <dd>{lawyerName || "Sin abogado visible"}</dd>
                    </div>
                  </dl>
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