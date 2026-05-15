"use client";

import * as React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { ArrowRight, CheckCircle2, FileSearch, Plus, Scale, UserRound } from "lucide-react";
import { PortalHeroBanner, PriorityBadge, StatusBadge, SubjectBadge } from "@/features/shared/components";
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
    const assigned = cases.filter((item) => Boolean(item.lawyer_name)).length;

    return {
      total: cases.length,
      active,
      finished,
      assigned,
    };
  }, [cases]);

  if (isLoading) {
    return <ClientCasesPageSkeleton />;
  }

  return (
    <div className="space-y-6">
      <PortalHeroBanner
        eyebrow="Cliente"
        title="Sus solicitudes legales"
        description="Desde aquí puede consultar el estado de cada caso, revisar si ya fue asignado y abrir el detalle cuando necesite contexto o próximos pasos."
        action={
          <Button asChild className="gap-2 bg-white text-petroleo hover:bg-white/90">
            <Link href="/client/cases/new">
              <Plus className="h-4 w-4" />
              Nueva solicitud
            </Link>
          </Button>
        }
        metrics={[
          {
            label: "Casos",
            value: String(summary.total),
            icon: <Scale className="h-4 w-4" />,
            helper: "Solicitudes registradas",
          },
          {
            label: "Activos",
            value: String(summary.active),
            icon: <UserRound className="h-4 w-4" />,
            helper: "Pendientes de cierre",
          },
          {
            label: "Asignados",
            value: String(summary.assigned),
            icon: <CheckCircle2 className="h-4 w-4" />,
            helper: "Con abogado visible",
          },
          {
            label: "Finalizados",
            value: String(summary.finished),
            helper: "Historial cerrado",
          },
        ]}
      />

      {error ? (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="py-6 text-sm text-destructive">
            No fue posible cargar sus casos. Vuelva a intentarlo en unos minutos.
          </CardContent>
        </Card>
      ) : null}

      {cases.length === 0 ? (
        <Card className="overflow-hidden border-dashed border-border/70 bg-muted/20">
          <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
            <div className="rounded-full bg-petroleo/10 p-4 text-petroleo">
              <FileSearch className="h-12 w-12" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-semibold">Aún no hay solicitudes registradas</h2>
              <p className="max-w-md text-sm leading-6 text-muted-foreground">
                Cuando se cargue el primer caso, aparecerá aquí con su estado,
                la materia y el abogado asignado cuando corresponda.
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
              <Card
                key={item.id}
                className="group overflow-hidden rounded-3xl border border-border/70 bg-card/95 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
              >
                <CardHeader className="gap-4 border-b border-border/60 bg-muted/20 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardDescription>#{item.code ?? item.id}</CardDescription>
                      <StatusBadge status={uiStatus} />
                      <PriorityBadge priority={uiPriority} />
                    </div>
                    <CardTitle className="text-xl leading-tight">
                      {item.subject ?? "Caso sin materia"}
                    </CardTitle>
                  </div>
                  {subject ? <SubjectBadge subject={subject} /> : null}
                </CardHeader>
                <CardContent className="space-y-5 p-6">
                  <p className="text-sm leading-6 text-muted-foreground">
                    {item.description ?? "Sin descripción disponible."}
                  </p>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-border/60 bg-muted/15 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Fecha</p>
                      <p className="mt-2 text-sm font-medium text-foreground">{formatPortalDate(item.date)}</p>
                    </div>
                    <div className="rounded-2xl border border-border/60 bg-muted/15 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Abogado asignado</p>
                      <p className="mt-2 text-sm font-medium text-foreground">{item.lawyer_name ?? "Asignación pendiente"}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end">
                    <Button asChild variant="outline" className="gap-2 group-hover:border-petroleo/40 group-hover:text-petroleo">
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