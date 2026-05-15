"use client";

import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Archive, ArrowRight, BriefcaseBusiness, FileCheck2, UserRound } from "lucide-react";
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
  const withLawyer = cases.filter((item) => Boolean(item.lawyer_name)).length;

  if (isLoading) {
    return <ClientHistorySkeleton />;
  }

  return (
    <div className="space-y-6">
      <PortalHeroBanner
        eyebrow="Cliente"
        title="Historial de casos"
        description="Aquí se conservan los casos finalizados para consulta, referencia y seguimiento del trabajo ya cerrado."
        metrics={[
          {
            label: "Historial",
            value: String(cases.length),
            icon: <Archive className="h-4 w-4" />,
            helper: "Casos cerrados",
          },
          {
            label: "Con abogado",
            value: String(withLawyer),
            icon: <UserRound className="h-4 w-4" />,
            helper: "Con responsable visible",
          },
          {
            label: "Con código",
            value: String(cases.filter((item) => Boolean(item.code)).length),
            icon: <FileCheck2 className="h-4 w-4" />,
            helper: "Expedientes identificados",
          },
          {
            label: "Registros",
            value: String(cases.length),
            icon: <BriefcaseBusiness className="h-4 w-4" />,
            helper: "Referencia histórica",
          },
        ]}
      />

      {error ? (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="py-6 text-sm text-destructive">
            No fue posible cargar el historial en este momento.
          </CardContent>
        </Card>
      ) : null}

      {!cases.length ? (
        <Card className="overflow-hidden border-dashed border-border/70 bg-muted/20">
          <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
            <div className="rounded-full bg-petroleo/10 p-4 text-petroleo">
              <Archive className="h-12 w-12" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-semibold">Aún no hay historial disponible</h2>
              <p className="max-w-md text-sm leading-6 text-muted-foreground">
                Cuando un caso se cierre, permanecerá aquí como referencia para futuras consultas.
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
                    {item.description ?? "Sin descripción disponible."}
                  </p>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-border/60 bg-muted/15 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Fecha</p>
                      <p className="mt-2 text-sm font-medium text-foreground">{formatPortalDate(item.date)}</p>
                    </div>
                    <div className="rounded-2xl border border-border/60 bg-muted/15 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Abogado</p>
                      <p className="mt-2 text-sm font-medium text-foreground">{item.lawyer_name ?? "Sin abogado visible"}</p>
                    </div>
                  </div>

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