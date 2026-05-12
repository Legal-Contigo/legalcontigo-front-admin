"use client";

import * as React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { ArrowRight, BriefcaseBusiness } from "lucide-react";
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

  if (isLoading) {
    return <LawyerCasesSkeleton />;
  }

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Casos asignados</h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Este panel ya consume el listado real del abogado. Desde acá podés
          entrar al workspace operativo de cada caso y seguir el avance.
        </p>
      </section>

      {error ? (
        <Card className="border-destructive/40">
          <CardContent className="py-6 text-sm text-destructive">
            No pudimos cargar tus casos asignados. Intentá nuevamente en unos minutos.
          </CardContent>
        </Card>
      ) : null}

      <Tabs defaultValue="active" className="space-y-4">
        <TabsList>
          <TabsTrigger value="active">Activos ({activeCases.length})</TabsTrigger>
          <TabsTrigger value="finished">Finalizados ({finishedCases.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="active">
          <LawyerCasesGrid items={activeCases} emptyLabel="No tenés casos activos asignados." />
        </TabsContent>

        <TabsContent value="finished">
          <LawyerCasesGrid items={finishedCases} emptyLabel="Todavía no cerraste casos en este panel." />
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
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
          <BriefcaseBusiness className="h-12 w-12 text-muted-foreground/50" />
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
          <Card key={item.id}>
            <CardHeader className="gap-4 sm:flex-row sm:items-start sm:justify-between">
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
            <CardContent className="space-y-5">
              <p className="text-sm leading-6 text-muted-foreground">
                {item.description ?? "Sin descripción operativa disponible."}
              </p>

              <dl className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
                <div>
                  <dt className="font-medium text-foreground">Fecha</dt>
                  <dd>{formatPortalDate(item.date)}</dd>
                </div>
                <div>
                  <dt className="font-medium text-foreground">Workspace</dt>
                  <dd>Disponible para seguimiento y contexto</dd>
                </div>
              </dl>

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