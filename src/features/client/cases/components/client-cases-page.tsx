"use client";

import * as React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { ArrowRight, FileSearch, Plus } from "lucide-react";
import { PriorityBadge, StatusBadge, SubjectBadge } from "@/features/shared/components";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  mapPortalCasePriority,
  mapPortalCaseStatus,
  useClientCasesList,
} from "@/shared/hooks/use-cases";
import type { CaseSubject } from "@/shared/lib/types";

function formatPortalDate(value: string | null) {
  if (!value) return "Sin fecha";

  if (value.includes("/")) {
    return value;
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return format(parsed, "dd MMM yyyy", { locale: es });
}

function toSubject(value: string | null): CaseSubject | null {
  const normalized = value?.toLowerCase();

  if (
    normalized === "civil" ||
    normalized === "laboral" ||
    normalized === "mercantil" ||
    normalized === "penal" ||
    normalized === "familiar" ||
    normalized === "otro"
  ) {
    return normalized;
  }

  return null;
}

function ClientCasesPageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index}>
            <CardHeader className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-20" />
            </CardHeader>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardHeader className="space-y-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-6 w-36" />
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

export function ClientCasesPage() {
  const { data, error, isLoading } = useClientCasesList({ per_page: 12 });
  const cases = React.useMemo(() => data?.data ?? [], [data?.data]);

  const summary = React.useMemo(() => {
    const active = cases.filter((item) => mapPortalCaseStatus(item.status) !== "finalizado").length;
    const finished = cases.length - active;

    return {
      total: cases.length,
      active,
      finished,
    };
  }, [cases]);

  if (isLoading) {
    return <ClientCasesPageSkeleton />;
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-3xl border border-border/60 bg-card p-6 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Cliente
          </p>
          <div className="space-y-1">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              Tus solicitudes legales
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Desde acá seguís el estado de cada caso, revisás si ya fue asignado
              y entrás al detalle cuando necesites contexto o próximos pasos.
            </p>
          </div>
        </div>
        <Button asChild className="gap-2 bg-petroleo hover:bg-petroleo/90">
          <Link href="/client/cases/new">
            <Plus className="h-4 w-4" />
            Nueva solicitud
          </Link>
        </Button>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total</CardDescription>
            <CardTitle className="text-3xl">{summary.total}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Activos</CardDescription>
            <CardTitle className="text-3xl">{summary.active}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Finalizados</CardDescription>
            <CardTitle className="text-3xl">{summary.finished}</CardTitle>
          </CardHeader>
        </Card>
      </section>

      {error ? (
        <Card className="border-destructive/40">
          <CardContent className="py-6 text-sm text-destructive">
            No pudimos cargar tus casos. Intentá nuevamente en unos minutos.
          </CardContent>
        </Card>
      ) : null}

      {cases.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
            <FileSearch className="h-12 w-12 text-muted-foreground/50" />
            <div className="space-y-1">
              <h2 className="text-xl font-semibold">Todavía no registraste solicitudes</h2>
              <p className="max-w-md text-sm text-muted-foreground">
                Cuando cargues tu primer caso, lo vas a ver acá con su estado,
                la materia y el abogado asignado si ya fue tomado.
              </p>
            </div>
            <Button asChild className="gap-2 bg-petroleo hover:bg-petroleo/90">
              <Link href="/client/cases/new">
                <Plus className="h-4 w-4" />
                Crear primer caso
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <section className="grid gap-4 xl:grid-cols-2">
          {cases.map((item) => {
            const uiStatus = mapPortalCaseStatus(item.status);
            const uiPriority = mapPortalCasePriority(item.priority);
            const subject = toSubject(item.subject);

            return (
              <Card key={item.id} className="border-border/70">
                <CardHeader className="gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardDescription>#{item.code ?? item.id}</CardDescription>
                      <StatusBadge status={uiStatus} />
                      <PriorityBadge priority={uiPriority} />
                    </div>
                    <CardTitle className="text-xl">{item.subject ?? "Caso sin materia"}</CardTitle>
                  </div>
                  {subject ? <SubjectBadge subject={subject} /> : null}
                </CardHeader>
                <CardContent className="space-y-5">
                  <p className="text-sm leading-6 text-muted-foreground">
                    {item.description ?? "Sin descripción disponible."}
                  </p>

                  <dl className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
                    <div>
                      <dt className="font-medium text-foreground">Fecha</dt>
                      <dd>{formatPortalDate(item.date)}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-foreground">Abogado</dt>
                      <dd>{item.lawyer_name ?? "Aún sin asignar"}</dd>
                    </div>
                  </dl>

                  <div className="flex items-center justify-end">
                    <Button asChild variant="outline" className="gap-2">
                      <Link href={`/client/cases/${item.id}`}>
                        Ver detalle
                        <ArrowRight className="h-4 w-4" />
                      </Link>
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