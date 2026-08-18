"use client";

import * as React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  MessageCircle,
  PhoneCall,
  ShieldAlert,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { handleActionError } from "@/shared/lib/forms";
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
  useChangeCaseStatusMutation,
} from "@/shared/hooks/use-cases";
import type { CaseSubject } from "@/shared/lib/types";

interface LawyerCaseWorkspacePageProps {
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

function LawyerCaseWorkspaceSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-9 w-72" />
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardContent className="space-y-3 py-6">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-20 w-full" />
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardContent className="space-y-3 py-6">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-full" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function LawyerCaseWorkspacePage({ caseId }: LawyerCaseWorkspacePageProps) {
  const { data, error, isLoading } = useCaseApiDetail(caseId);
  const { data: timelineResponse } = useCaseTimeline(caseId);
  const { data: lawyerHistoryResponse } = useCaseLawyerHistory(caseId);
  const changeStatusMutation = useChangeCaseStatusMutation(caseId);

  const caseDetail = data?.data;

  const activityFeed = React.useMemo(() => {
    const statusItems = mapCaseTimelineToFeedItems(timelineResponse?.data ?? []);
    const lawyerItems = mapLawyerHistoryToFeedItems(lawyerHistoryResponse?.data ?? []);

    return [...statusItems, ...lawyerItems].sort(
      (left, right) => new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime(),
    );
  }, [lawyerHistoryResponse?.data, timelineResponse?.data]);

  if (isLoading) {
    return <LawyerCaseWorkspaceSkeleton />;
  }

  if (error || !caseDetail) {
    return (
      <Card className="border-destructive/40">
        <CardContent className="flex flex-col gap-4 py-8">
          <p className="text-sm text-destructive">
            No pudimos cargar el workspace del caso solicitado.
          </p>
          <div>
            <Button asChild variant="outline">
              <Link href="/lawyer/cases">Volver a casos</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const status = mapPortalCaseStatus(caseDetail.status);
  const priority = mapPortalCasePriority(caseDetail.priority);
  const subject = toSubject(caseDetail.subject);
  const clientName = [
    caseDetail.client?.name,
    caseDetail.client?.second_name,
    caseDetail.client?.last_name,
    caseDetail.client?.second_last_name,
  ]
    .filter(Boolean)
    .join(" ");
  const whatsappHref = caseDetail.client?.phone
    ? `https://wa.me/${caseDetail.client.phone.replace(/[^0-9]/g, "")}`
    : null;

  const handleMarkAsReceived = async () => {
    try {
      await changeStatusMutation.mutateAsync({ status: 3, observation: null });
      toast.success("Caso marcado como recibido");
    } catch (error) {
      handleActionError(error, "No se pudo actualizar el estado del caso");
    }
  };

  return (
    <div className="space-y-6">
      <PortalHeroBanner
        eyebrow="Abogado"
        title={`Workspace #${caseDetail.code ?? caseDetail.id}`}
        description="Espacio operativo para revisar contexto, tomar contacto con el cliente y seguir el avance de cada expediente desde una sola vista."
        backHref="/lawyer/cases"
        backLabel="Volver a casos"
        badge={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={status} />
            <PriorityBadge priority={priority} />
            {subject ? <SubjectBadge subject={subject} /> : null}
          </div>
        }
        action={status === "asignado" ? (
          <Button
            onClick={handleMarkAsReceived}
            disabled={changeStatusMutation.isPending}
            className="bg-white text-petroleo hover:bg-white/90"
          >
            Confirmar recepción
          </Button>
        ) : null}
        metrics={[
          {
            label: "Cliente",
            value: clientName || "Sin nombre",
            helper: "Contacto principal",
          },
          {
            label: "Llamada",
            value: `${caseDetail.time_call ?? 0} min`,
            helper: "Duración objetivo",
          },
          {
            label: "Actividad",
            value: String(activityFeed.length),
            helper: "Movimientos visibles",
          },
        ]}
      />

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <Card className="rounded-3xl border border-border/70 shadow-sm">
            <CardHeader>
              <CardTitle>Contexto del caso</CardTitle>
              <CardDescription>
                Información base para arrancar contacto, revisar el alcance y preparar la atención.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <h2 className="text-sm font-medium text-foreground">Descripción</h2>
                <p className="rounded-2xl border border-border/60 bg-muted/30 p-4 text-sm leading-6 text-muted-foreground">
                  {caseDetail.description ?? "Sin descripción operativa disponible."}
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Card className="rounded-2xl border-dashed border-border/70 bg-muted/15">
                  <CardHeader>
                    <CardTitle className="text-base">Caso padre</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    {caseDetail.parent
                      ? `#${caseDetail.parent.code ?? caseDetail.parent.id}`
                      : "No tiene caso padre asociado."}
                  </CardContent>
                </Card>
                <Card className="rounded-2xl border-dashed border-border/70 bg-muted/15">
                  <CardHeader>
                    <CardTitle className="text-base">Subcasos</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    {caseDetail.sub_cases?.length
                      ? `${caseDetail.sub_cases.length} derivados vinculados.`
                      : "Todavía no hay derivados registrados."}
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-3xl border-dashed border-amber-300/60 bg-amber-50/60 shadow-sm dark:border-amber-500/30 dark:bg-amber-950/15">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <PhoneCall className="h-4 w-4" />
                Sala de llamada
              </CardTitle>
              <CardDescription>
                Mockup operativo hasta que quede expuesto el flujo real de sesión y cierre de llamada.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                <span>Duración objetivo: {caseDetail.time_call ?? 0} min</span>
                <span>Estado del módulo: pendiente de backend</span>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button disabled className="gap-2">
                  <PhoneCall className="h-4 w-4" />
                  Iniciar llamada
                </Button>
                <Button disabled variant="outline" className="gap-2">
                  <ShieldAlert className="h-4 w-4" />
                  Solicitar ayuda del master
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-3xl border border-border/70 shadow-sm">
            <CardHeader>
              <CardTitle>Actividad reciente</CardTitle>
            </CardHeader>
            <CardContent>
              {activityFeed.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Todavía no hay movimientos registrados para este caso.
                </p>
              ) : (
                <div className="space-y-4">
                  {activityFeed.slice(0, 8).map((item) => (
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

        <div className="space-y-6">
          <Card className="rounded-3xl border border-border/70 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <UserRound className="h-4 w-4" />
                Cliente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>{clientName || "Sin nombre disponible"}</p>
              <p>{caseDetail.client?.email ?? "Sin email registrado"}</p>
              <p>{caseDetail.client?.phone ?? "Sin teléfono registrado"}</p>
              <p>{caseDetail.client?.identification ?? "Sin identificación registrada"}</p>
              {whatsappHref ? (
                <Button asChild variant="outline" className="w-full gap-2">
                  <Link href={whatsappHref} target="_blank" rel="noreferrer">
                    <MessageCircle className="h-4 w-4" />
                    Abrir WhatsApp
                  </Link>
                </Button>
              ) : null}
            </CardContent>
          </Card>

          <Card className="rounded-3xl border border-border/70 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Estado operativo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>Estado actual: {caseDetail.status ?? "Sin estado"}</p>
              <p>Materia: {caseDetail.subject ?? "Sin materia"}</p>
              <p>
                Última actualización visible: {activityFeed[0]
                  ? format(new Date(activityFeed[0].timestamp), "dd MMM yyyy · HH:mm", { locale: es })
                  : "Sin movimientos"}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}