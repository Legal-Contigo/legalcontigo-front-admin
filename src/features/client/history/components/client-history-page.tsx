"use client";

import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Archive, ArrowRight } from "lucide-react";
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
  useClientCaseHistory,
} from "@/shared/hooks/use-cases";
import type { CaseSubject } from "@/shared/lib/types";

function formatPortalDate(value: string | null) {
  if (!value) return "Sin fecha";

  if (value.includes("/")) return value;

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? value
    : format(parsed, "dd MMM yyyy", { locale: es });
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

function ClientHistorySkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-9 w-48" />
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

export function ClientHistoryPage() {
  const { data, error, isLoading } = useClientCaseHistory({ per_page: 20 });
  const cases = data?.data ?? [];

  if (isLoading) {
    return <ClientHistorySkeleton />;
  }

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Historial</h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Casos cerrados o finalizados que quedan como referencia de tu actividad legal.
        </p>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="md:col-span-2 xl:col-span-1">
          <CardHeader className="pb-2">
            <CardDescription>Total</CardDescription>
            <CardTitle className="text-3xl">{cases.length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {error ? (
        <Card className="border-destructive/40">
          <CardContent className="py-6 text-sm text-destructive">
            No pudimos cargar tu historial en este momento.
          </CardContent>
        </Card>
      ) : null}

      {!cases.length ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
            <Archive className="h-12 w-12 text-muted-foreground/50" />
            <div className="space-y-1">
              <h2 className="text-xl font-semibold">Todavía no tenés historial</h2>
              <p className="max-w-md text-sm text-muted-foreground">
                Cuando un caso se cierre, lo vas a seguir viendo acá como referencia.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <section className="grid gap-4 xl:grid-cols-2">
          {cases.map((item) => {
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
                    {item.description ?? "Sin descripción disponible."}
                  </p>

                  <dl className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
                    <div>
                      <dt className="font-medium text-foreground">Fecha</dt>
                      <dd>{formatPortalDate(item.date)}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-foreground">Abogado</dt>
                      <dd>{item.lawyer_name ?? "Sin abogado visible"}</dd>
                    </div>
                  </dl>

                  <div className="flex justify-end">
                    <Button asChild variant="outline" className="gap-2">
                      <Link href={`/client/cases/${item.id}`}>
                        Ver caso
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