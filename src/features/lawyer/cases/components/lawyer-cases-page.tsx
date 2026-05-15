"use client";

import * as React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { ArrowRight, BriefcaseBusiness, CheckCircle2, UserRound } from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import {
  mapPortalCasePriority,
  mapPortalCaseStatus,
  useLawyerCasesList,
} from "@/shared/hooks/use-cases";
import type { ApiPortalCaseListItem } from "@/shared/lib/api/types";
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

function LawyerCasesSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-9 w-56" />
      <div className="grid gap-4 xl:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardHeader className="space-y-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-6 w-48" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function LawyerCasesPage() {
  const { data, error, isLoading } = useLawyerCasesList({ per_page: 12 });
  const cases = React.useMemo(() => data?.data ?? [], [data?.data]);

  const activeCases = React.useMemo(
    () => cases.filter((item) => mapPortalCaseStatus(item.status) !== "finalizado"),
    [cases],
  );
  const finishedCases = React.useMemo(
    () => cases.filter((item) => mapPortalCaseStatus(item.status) === "finalizado"),
    [cases],
  );
  const pendingReception = React.useMemo(
    () => activeCases.filter((item) => mapPortalCaseStatus(item.status) === "asignado").length,
    [activeCases],
  );

  if (isLoading) {
    return <LawyerCasesSkeleton />;
  }

  return (
    <div className="space-y-6">
      <PortalHeroBanner
        eyebrow="Abogado"
        title="Casos asignados"
        description="Vista operativa para consultar los casos activos, revisar el histórico cerrado y abrir el workspace de cada expediente con contexto completo."
        metrics={[
          {
            label: "Total",
            value: String(cases.length),
            icon: <BriefcaseBusiness className="h-4 w-4" />,
            helper: "Expedientes visibles",
          },
          {
            label: "Activos",
            value: String(activeCases.length),
            icon: <UserRound className="h-4 w-4" />,
            helper: "En seguimiento",
          },
          {
            label: "Por confirmar",
            value: String(pendingReception),
            icon: <CheckCircle2 className="h-4 w-4" />,
            helper: "Pendientes de recepción",
          },
          {
            label: "Finalizados",
            value: String(finishedCases.length),
            helper: "Casos cerrados",
          },
        ]}
      />

      {error ? (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="py-6 text-sm text-destructive">
            No fue posible cargar los casos asignados. Vuelva a intentarlo en unos minutos.
          </CardContent>
        </Card>
      ) : null}

      <Tabs defaultValue="active" className="space-y-4">
        <TabsList variant="line" className="border-b border-border/60">
          <TabsTrigger value="active" className="px-4 py-2.5 after:bg-petroleo data-[state=active]:text-petroleo">
            Activos ({activeCases.length})
          </TabsTrigger>
          <TabsTrigger value="finished" className="px-4 py-2.5 after:bg-petroleo data-[state=active]:text-petroleo">
            Finalizados ({finishedCases.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active">
          <LawyerCasesGrid items={activeCases} emptyLabel="No hay casos activos asignados en este momento." />
        </TabsContent>

        <TabsContent value="finished">
          <LawyerCasesGrid items={finishedCases} emptyLabel="Aún no hay casos cerrados en este panel." />
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface LawyerCasesGridProps {
  items: ApiPortalCaseListItem[];
  emptyLabel: string;
}

function LawyerCasesGrid({ items, emptyLabel }: LawyerCasesGridProps) {
  if (!items.length) {
    return (
      <Card className="overflow-hidden border-dashed border-border/70 bg-muted/20">
        <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
          <div className="rounded-full bg-petroleo/10 p-4 text-petroleo">
            <BriefcaseBusiness className="h-12 w-12" />
          </div>
          <p className="text-sm text-muted-foreground">{emptyLabel}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {items.map((item) => {
        const status = mapPortalCaseStatus(item.status);
        const priority = mapPortalCasePriority(item.priority);
        const subject = toSubject(item.subject);

        return (
          <Card key={item.id} className="overflow-hidden rounded-3xl border border-border/70 bg-card/95 shadow-sm">
            <CardHeader className="gap-4 border-b border-border/60 bg-muted/20 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <CardDescription>#{item.code ?? item.id}</CardDescription>
                  <StatusBadge status={status} />
                  <PriorityBadge priority={priority} />
                </div>
                <CardTitle className="text-xl">{item.subject ?? "Caso sin materia"}</CardTitle>
              </div>
              {subject ? <SubjectBadge subject={subject} /> : null}
            </CardHeader>
            <CardContent className="space-y-5 p-6">
              <p className="text-sm leading-6 text-muted-foreground">
                {item.description ?? "Sin descripción operativa disponible."}
              </p>

              <div className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
                <div className="rounded-2xl border border-border/60 bg-muted/15 p-4">
                  <dt className="font-medium text-foreground">Fecha</dt>
                  <dd className="mt-2">{formatPortalDate(item.date)}</dd>
                </div>
                <div className="rounded-2xl border border-border/60 bg-muted/15 p-4">
                  <dt className="font-medium text-foreground">Workspace</dt>
                  <dd className="mt-2">Disponible para seguimiento y contexto</dd>
                </div>
              </div>

              <div className="flex justify-end">
                <Button asChild variant="outline" className="gap-2">
                  <Link href={`/lawyer/cases/${item.id}`}>
                    Abrir workspace
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}