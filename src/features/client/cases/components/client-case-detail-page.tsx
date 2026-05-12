"use client";

import * as React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { ArrowLeft, PhoneCall, PhoneOff, UserRound } from "lucide-react";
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
  mapCaseTimelineToFeedItems,
  mapLawyerHistoryToFeedItems,
  mapPortalCasePriority,
  mapPortalCaseStatus,
  useCaseApiDetail,
  useCaseLawyerHistory,
  useCaseTimeline,
} from "@/shared/hooks/use-cases";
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
  const clientName = [
    caseDetail.client?.name,
    caseDetail.client?.second_name,
    caseDetail.client?.last_name,
    caseDetail.client?.second_last_name,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button asChild size="icon" variant="ghost">
            <Link href="/client/cases">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">
                Caso #{caseDetail.code ?? caseDetail.id}
              </h1>
              <StatusBadge status={status} />
              <PriorityBadge priority={priority} />
            </div>
            <p className="text-sm text-muted-foreground">
              Seguimiento operativo y contexto del caso.
            </p>
          </div>
        </div>
        {subject ? <SubjectBadge subject={subject} /> : null}
      </div>

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Resumen del caso</CardTitle>
              <CardDescription>
                Esto es lo que ve el equipo legal para comenzar a trabajar tu solicitud.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <dl className="grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="font-medium text-foreground">Cliente</dt>
                  <dd className="text-muted-foreground">{clientName || "Sin nombre cargado"}</dd>
                </div>
                <div>
                  <dt className="font-medium text-foreground">Abogado asignado</dt>
                  <dd className="text-muted-foreground">
                    {caseDetail.lawyer
                      ? `${caseDetail.lawyer.name ?? ""} ${caseDetail.lawyer.last_name ?? ""}`.trim()
                      : "Pendiente de asignación"}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2">
                <h2 className="text-sm font-medium text-foreground">Descripción</h2>
                <p className="rounded-2xl border border-border/60 bg-muted/30 p-4 text-sm leading-6 text-muted-foreground">
                  {caseDetail.description ?? "Sin descripción disponible."}
                </p>
              </div>

              {(caseDetail.parent || (caseDetail.sub_cases?.length ?? 0) > 0) ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <Card className="border-dashed">
                    <CardHeader>
                      <CardTitle className="text-base">Caso padre</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-muted-foreground">
                      {caseDetail.parent
                        ? `#${caseDetail.parent.code ?? caseDetail.parent.id}`
                        : "Este caso no depende de un caso padre."}
                    </CardContent>
                  </Card>
                  <Card className="border-dashed">
                    <CardHeader>
                      <CardTitle className="text-base">Subcasos</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-muted-foreground">
                      {caseDetail.sub_cases?.length
                        ? `${caseDetail.sub_cases.length} derivados vinculados.`
                        : "Sin derivados registrados todavía."}
                    </CardContent>
                  </Card>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card className="border-dashed border-amber-300/60 bg-amber-50/60 dark:border-amber-500/30 dark:bg-amber-950/15">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <PhoneCall className="h-4 w-4" />
                Llamada legal
              </CardTitle>
              <CardDescription>
                Este módulo entra en la próxima implementación. Mientras tanto, el
                caso ya queda preparado para mostrar estado, duración objetivo y
                disponibilidad de la sesión.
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
                  Entrar a llamada
                </Button>
                <Button disabled variant="outline" className="gap-2">
                  <PhoneOff className="h-4 w-4" />
                  Reagendar llamada
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <UserRound className="h-4 w-4" />
                Contacto asociado
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>{caseDetail.client?.email ?? "Sin email registrado"}</p>
              <p>{caseDetail.client?.phone ?? "Sin teléfono registrado"}</p>
              <p>{caseDetail.client?.identification ?? "Sin identificación registrada"}</p>
            </CardContent>
          </Card>

          <Card>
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