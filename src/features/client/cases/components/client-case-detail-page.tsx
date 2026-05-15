"use client";

import * as React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { PhoneCall, PhoneOff, UserRound } from "lucide-react";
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
  mapCaseTimelineToFeedItems,
  mapLawyerHistoryToFeedItems,
  mapPortalCasePriority,
  mapPortalCaseStatus,
  useCaseApiDetail,
  useCaseLawyerHistory,
  useCaseTimeline,
} from "@/shared/hooks/use-cases";
import { useLawyerDetail } from "@/shared/hooks/use-lawyers";
import type { CaseSubject } from "@/shared/lib/types";

interface ClientCaseDetailPageProps {
  caseId: string;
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

function ClientCaseDetailSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-64" />
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardContent className="space-y-3 py-6">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-20 w-full" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="space-y-3 py-6">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardContent className="space-y-3 py-6">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function ClientCaseDetailPage({ caseId }: ClientCaseDetailPageProps) {
  const { data, error, isLoading } = useCaseApiDetail(caseId);
  const { data: timelineResponse } = useCaseTimeline(caseId);
  const { data: lawyerHistoryResponse } = useCaseLawyerHistory(caseId);

  const caseDetail = data?.data;
  const { data: lawyerDetailResponse } = useLawyerDetail(caseDetail?.lawyer?.id ?? 0);

  const activityFeed = React.useMemo(() => {
    const statusItems = mapCaseTimelineToFeedItems(timelineResponse?.data ?? []);
    const lawyerItems = mapLawyerHistoryToFeedItems(lawyerHistoryResponse?.data ?? []);

    return [...statusItems, ...lawyerItems].sort(
      (left, right) => new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime(),
    );
  }, [lawyerHistoryResponse?.data, timelineResponse?.data]);

  if (isLoading) {
    return <ClientCaseDetailSkeleton />;
  }

  if (error || !caseDetail) {
    return (
      <Card className="border-destructive/40">
        <CardContent className="flex flex-col gap-4 py-8">
          <p className="text-sm text-destructive">
            No pudimos cargar el detalle del caso solicitado.
          </p>
          <div>
            <Button asChild variant="outline">
              <Link href="/client/cases">Volver a casos</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const subject = toSubject(caseDetail.subject);
  const status = mapPortalCaseStatus(caseDetail.status);
  const priority = mapPortalCasePriority(caseDetail.priority);
  const lawyerDetail = lawyerDetailResponse?.data;
  const lawyerName = [
    lawyerDetail?.name ?? caseDetail.lawyer?.name,
    lawyerDetail?.second_name,
    lawyerDetail?.last_name ?? caseDetail.lawyer?.last_name,
    lawyerDetail?.second_last_name,
  ]
    .filter(Boolean)
    .join(" ");
  const lastActivityLabel = activityFeed[0]
    ? format(new Date(activityFeed[0].timestamp), "dd MMM yyyy · HH:mm", { locale: es })
    : "Sin movimientos";

  return (
    <div className="space-y-6">
      <PortalHeroBanner
        eyebrow="Cliente"
        title={`Caso #${caseDetail.code ?? caseDetail.id}`}
        description="Resumen operativo del caso, movimientos recientes y datos del abogado asignado para que toda la información relevante quede en una sola vista."
        backHref="/client/cases"
        backLabel="Volver a casos"
        badge={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={status} />
            <PriorityBadge priority={priority} />
            {subject ? <SubjectBadge subject={subject} /> : null}
          </div>
        }
        metrics={[
          {
            label: "Último movimiento",
            value: lastActivityLabel,
            helper: "Seguimiento visible",
          },
          {
            label: "Abogado",
            value: lawyerName || "Pendiente",
            helper: lawyerDetail?.code_inpre ? `INPRE ${lawyerDetail.code_inpre}` : "Asignación en curso",
          },
          {
            label: "Llamada",
            value: `${caseDetail.time_call ?? 0} min`,
            helper: "Duración objetivo",
          },
        ]}
      />

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <Card className="rounded-3xl border border-border/70 shadow-sm">
            <CardHeader>
              <CardTitle>Resumen del caso</CardTitle>
              <CardDescription>
                Información base para comprender el alcance, los tiempos y las relaciones del caso.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <DetailInfoCard label="Último movimiento" value={lastActivityLabel} />
                <DetailInfoCard label="Tiempo de llamada" value={`${caseDetail.time_call ?? 0} minutos`} />
                <DetailInfoCard
                  label="Caso padre"
                  value={caseDetail.parent ? `#${caseDetail.parent.code ?? caseDetail.parent.id}` : "Sin caso padre"}
                />
                <DetailInfoCard
                  label="Subcasos"
                  value={caseDetail.sub_cases?.length ? `${caseDetail.sub_cases.length} vinculados` : "Sin derivados"}
                />
              </div>

              <div className="space-y-2">
                <h2 className="text-sm font-medium text-foreground">Descripción</h2>
                <p className="rounded-2xl border border-border/60 bg-muted/30 p-4 text-sm leading-6 text-muted-foreground">
                  {caseDetail.description ?? "Sin descripción disponible."}
                </p>
              </div>

              {(caseDetail.parent || (caseDetail.sub_cases?.length ?? 0) > 0) ? (
                <div className="rounded-2xl border border-dashed border-border/70 bg-muted/15 p-4 text-sm text-muted-foreground">
                  {caseDetail.parent
                    ? `Este caso se relaciona con el expediente #${caseDetail.parent.code ?? caseDetail.parent.id}.`
                    : "No hay un caso padre relacionado."}
                  {caseDetail.sub_cases?.length
                    ? ` También existen ${caseDetail.sub_cases.length} subcasos vinculados.`
                    : ""}
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card className="rounded-3xl border-dashed border-amber-300/60 bg-amber-50/60 shadow-sm dark:border-amber-500/30 dark:bg-amber-950/15">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <PhoneCall className="h-4 w-4" />
                Llamada legal
              </CardTitle>
              <CardDescription>
                Este módulo entra en la próxima implementación. Mientras tanto,
                la vista deja visible el tiempo objetivo y el estado previsto de la sesión.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                <span>Duración objetivo: {caseDetail.time_call ?? 0} min</span>
                <span>Estado de llamada: placeholder activo</span>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button disabled className="gap-2">
                  <PhoneCall className="h-4 w-4" />
                  Ingresar a llamada
                </Button>
                <Button disabled variant="outline" className="gap-2">
                  <PhoneOff className="h-4 w-4" />
                  Reprogramar llamada
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="rounded-3xl border border-border/70 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <UserRound className="h-4 w-4" />
                Abogado asignado
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              {caseDetail.lawyer ? (
                <>
                  <div>
                    <p className="text-base font-semibold text-foreground">{lawyerName}</p>
                    <p className="mt-1">{lawyerDetail?.email ?? "Correo no disponible"}</p>
                  </div>
                  <div className="rounded-2xl border border-border/60 bg-muted/15 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Registro profesional</p>
                    <p className="mt-2 font-medium text-foreground">{lawyerDetail?.code_inpre ?? "Sin INPRE visible"}</p>
                  </div>
                  <div className="rounded-2xl border border-border/60 bg-muted/15 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Cobertura</p>
                    <p className="mt-2 font-medium text-foreground">
                      {lawyerDetail?.subjects?.length
                        ? `${lawyerDetail.subjects.length} áreas disponibles`
                        : "Información de materias no disponible"}
                    </p>
                  </div>
                </>
              ) : (
                <p>La asignación del abogado aún se encuentra pendiente.</p>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-3xl border border-border/70 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Actividad reciente</CardTitle>
            </CardHeader>
            <CardContent>
              {activityFeed.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Todavía no hay movimientos registrados para mostrar.
                </p>
              ) : (
                <div className="space-y-4">
                  {activityFeed.slice(0, 6).map((item) => (
                    <div key={item.id} className="space-y-1 border-l border-border/70 pl-4">
                      <p className="text-sm font-medium text-foreground">{item.title}</p>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                      <p className="text-xs text-muted-foreground/80">
                        {format(new Date(item.timestamp), "dd MMM yyyy · HH:mm", { locale: es })}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function DetailInfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-muted/15 p-4">
      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
      <p className="mt-2 text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}