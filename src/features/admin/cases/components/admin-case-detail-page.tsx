"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, ExternalLink, Mail, Save, UserRound } from "lucide-react";
import { PriorityBadge, StatusBadge, SubjectBadge } from "@/features/shared/components";
import {
  buildCaseActivityFeed,
  CASE_STATUS_OPTIONS,
  getCaseClientFullName,
  getCaseStatusOptionByLabel,
  getSubjectIdByName,
  mapApiPriorityToUi,
  mapApiStatusToUi,
  mapApiSubjectToUi,
  mapUiPriorityToApi,
  type CaseActivityItem,
} from "@/features/admin/cases/lib/case-api-mappers";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { Textarea } from "@/shared/components/ui/textarea";
import { useApiLawyerOptions } from "@/shared/hooks/use-api-lawyer-options";
import { useSubjects } from "@/shared/hooks/use-catalogs";
import {
  useAssignCaseLawyerMutation,
  useCaseApiDetail,
  useCaseTimeline,
  useChangeCaseStatusMutation,
  useUpdateCaseMutation,
  mapCaseTimelineToFeedItems,
} from "@/shared/hooks/use-cases";
import { ApiError } from "@/shared/lib/api/client";
import type { ApiSubject } from "@/shared/lib/api/types";
import type { Priority } from "@/shared/lib/types";

interface AdminCaseDetailPageProps {
  caseId: string;
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("es-VE", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getLawyerOptionValue(
  lawyers: Array<{ id: string; userId?: string; backendLawyerId?: string }>,
  rawId: string | number | null | undefined,
) {
  if (rawId === null || rawId === undefined || rawId === "") return "";

  const normalizedId = String(rawId);
  const matchedLawyer = lawyers.find(
    (lawyer) =>
      lawyer.id === normalizedId ||
      lawyer.userId === normalizedId ||
      lawyer.backendLawyerId === normalizedId,
  );

  return matchedLawyer?.id ?? normalizedId;
}

export function AdminCaseDetailPage({ caseId }: AdminCaseDetailPageProps) {
  const { data, isLoading, error } = useCaseApiDetail(caseId);
  const { data: timelineResponse, isLoading: timelineLoading } = useCaseTimeline(caseId);
  const { lawyers, isLoading: lawyersLoading } = useApiLawyerOptions();
  const { data: subjectsResponse } = useSubjects({ remove_pagination: 1 });
  const updateMutation = useUpdateCaseMutation(caseId);
  const assignMutation = useAssignCaseLawyerMutation(caseId);
  const statusMutation = useChangeCaseStatusMutation(caseId);
  const [description, setDescription] = React.useState("");
  const [priority, setPriority] = React.useState<Priority>("baja");
  const [subjectId, setSubjectId] = React.useState("");
  const [lawyerId, setLawyerId] = React.useState("");
  const [assignObservations, setAssignObservations] = React.useState("");
  const [statusValue, setStatusValue] = React.useState("1");
  const [statusObservation, setStatusObservation] = React.useState("");
  const [localEvents, setLocalEvents] = React.useState<CaseActivityItem[]>([]);
  const [mockOverrides, setMockOverrides] = React.useState<{
    description?: string;
    priority?: Priority;
    subjectName?: string | null;
    lawyerId?: string;
    statusLabel?: string;
  }>({});
  const hydratedCaseIdRef = React.useRef<string | null>(null);

  const caseDetail = data?.data;
  const subjects = React.useMemo(() => subjectsResponse?.data ?? [], [subjectsResponse?.data]);

  React.useEffect(() => {
    if (!caseDetail) return;
    const currentCaseId = String(caseDetail.id);

    if (hydratedCaseIdRef.current === currentCaseId) return;

    setDescription(mockOverrides.description ?? caseDetail.description ?? "");
    setPriority(mockOverrides.priority ?? mapApiPriorityToUi(caseDetail.priority) ?? "baja");
    setLawyerId(
      getLawyerOptionValue(lawyers, mockOverrides.lawyerId ?? caseDetail.lawyer?.id ?? ""),
    );
    setStatusValue(String(getCaseStatusOptionByLabel(mockOverrides.statusLabel ?? caseDetail.status)?.value ?? 1));
    hydratedCaseIdRef.current = currentCaseId;
  }, [caseDetail, lawyers, mockOverrides.description, mockOverrides.lawyerId, mockOverrides.priority, mockOverrides.statusLabel]);

  React.useEffect(() => {
    if (!caseDetail || subjects.length === 0) return;

    setSubjectId((current) => {
      if (current) return current;
      return String(getSubjectIdByName(subjects, mockOverrides.subjectName ?? caseDetail.subject) ?? "");
    });
  }, [caseDetail, mockOverrides.subjectName, subjects]);

  const displayedSubjectName = mockOverrides.subjectName ?? caseDetail?.subject ?? null;
  const displayedPriority = mockOverrides.priority ?? (caseDetail ? mapApiPriorityToUi(caseDetail.priority) : null);
  const displayedStatus = mockOverrides.statusLabel ?? caseDetail?.status ?? null;
  const selectedLawyer = React.useMemo(
    () => lawyers.find((lawyer) => lawyer.id === lawyerId),
    [lawyerId, lawyers],
  );
  const displayedLawyer = React.useMemo(() => {
    if (mockOverrides.lawyerId) {
      return lawyers.find(
        (lawyer) =>
          lawyer.id === mockOverrides.lawyerId ||
          lawyer.userId === mockOverrides.lawyerId ||
          lawyer.backendLawyerId === mockOverrides.lawyerId,
      );
    }

    const caseLawyerId = caseDetail?.lawyer?.id;

    if (!caseLawyerId) {
      return undefined;
    }

    const normalizedCaseLawyerId = String(caseLawyerId);

    return lawyers.find(
      (lawyer) =>
        lawyer.id === normalizedCaseLawyerId ||
        lawyer.userId === normalizedCaseLawyerId ||
        lawyer.backendLawyerId === normalizedCaseLawyerId,
    );
  }, [caseDetail?.lawyer, lawyers, mockOverrides.lawyerId]);

  const timeline = React.useMemo(() => {
    const apiTimeline = timelineResponse?.data ?? [];

    if (apiTimeline.length > 0) {
      return [...localEvents, ...mapCaseTimelineToFeedItems(apiTimeline)].sort(
        (eventA, eventB) => new Date(eventB.timestamp).getTime() - new Date(eventA.timestamp).getTime(),
      );
    }

    return caseDetail ? buildCaseActivityFeed(caseDetail, localEvents) : localEvents;
  }, [caseDetail, localEvents, timelineResponse?.data]);

  async function handleSaveCase() {
    if (!caseDetail) return;
    const selectedSubject = subjects.find((subject) => String(subject.id) === subjectId);
    const nextSubjectName = selectedSubject?.name ?? displayedSubjectName;

    try {
      await updateMutation.mutateAsync({
        client_id: caseDetail.client?.id,
        subject_id: subjectId || undefined,
        priority: mapUiPriorityToApi(priority),
        description,
      });
      setMockOverrides((current) => ({
        ...current,
        description,
        priority,
        subjectName: nextSubjectName,
      }));
      toast.success("Caso actualizado en backend");
    } catch {
      setMockOverrides((current) => ({
        ...current,
        description,
        priority,
        subjectName: nextSubjectName,
      }));
      setLocalEvents((current) => [{
        id: `update-${Date.now()}`,
        title: "Actualización en modo mock",
        description: "El endpoint de update no terminó de responder; se reflejan cambios locales en la UI.",
        timestamp: new Date().toISOString(),
        isMock: true,
      }, ...current]);
      toast.info("Update aún no está listo; cambios reflejados localmente como mock");
    }
  }

  async function handleAssignLawyer() {
    if (!selectedLawyer) return;

    try {
      await assignMutation.mutateAsync({
        lawyer_id: Number(selectedLawyer.id),
        since: new Date().toISOString(),
        observations: assignObservations || undefined,
      });
      setMockOverrides((current) => ({ ...current, lawyerId }));
      setAssignObservations("");
      toast.success("Abogado asignado correctamente");
    } catch (error) {
      const message = error instanceof ApiError
        ? error.message
        : "No se pudo asignar el abogado con el contrato actual del backend.";
      toast.error(message);
    }
  }

  async function handleChangeStatus() {
    const selectedStatus = CASE_STATUS_OPTIONS.find((option) => String(option.value) === statusValue);
    if (!selectedStatus) return;

    try {
      await statusMutation.mutateAsync({
        status: Number(statusValue),
        observation: statusObservation || null,
      });
      setMockOverrides((current) => ({ ...current, statusLabel: selectedStatus.label }));
      setStatusObservation("");
      toast.success("Estado actualizado correctamente");
    } catch {
      setMockOverrides((current) => ({ ...current, statusLabel: selectedStatus.label }));
      setLocalEvents((current) => [{
        id: `status-${Date.now()}`,
        title: "Cambio de estado mock",
        description: `Se reflejó localmente el estado ${selectedStatus.label}.`,
        timestamp: new Date().toISOString(),
        isMock: true,
      }, ...current]);
      toast.info("El cambio de estado quedó reflejado localmente mientras backend termina de estabilizarse");
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-80 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error || !caseDetail) {
    return (
      <Card>
        <CardContent className="py-10">
          <p className="text-sm text-muted-foreground">No se pudo cargar el detalle del caso.</p>
        </CardContent>
      </Card>
    );
  }

  const subjectBadge = mapApiSubjectToUi(displayedSubjectName);
  const statusBadge = mapApiStatusToUi(displayedStatus);
  const clientName = getCaseClientFullName(caseDetail);
  const latestTimelineItem = timeline[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <Button asChild variant="ghost" className="w-fit pl-0 text-muted-foreground hover:text-foreground">
            <Link href="/admin/cases">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver a casos
            </Link>
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-petroleo">{caseDetail.code ?? `CASE-${caseDetail.id}`}</h1>
            {statusBadge ? <StatusBadge status={statusBadge} /> : <Badge variant="outline">{displayedStatus ?? "Sin estado"}</Badge>}
            {displayedPriority ? <PriorityBadge priority={displayedPriority} /> : null}
            {subjectBadge ? <SubjectBadge subject={subjectBadge} /> : <Badge variant="outline">{displayedSubjectName ?? "Sin materia"}</Badge>}
          </div>
          {/* <p className="text-sm text-muted-foreground">Detalle real desde cases.show. Update usa fallback mock si backend todavía no responde.</p> */}
        </div>
        {!caseDetail.isMain && caseDetail.parent ? (
          <Button asChild variant="outline">
            <Link href={`/admin/case/${caseDetail.parent.id}`}>
              Ir al caso padre
              <ExternalLink className="h-4 w-4" />
            </Link>
          </Button>
        ) : null}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.8fr)]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Cliente y contexto</CardTitle>
              <CardDescription>Información principal del caso y del cliente.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border/50 p-4">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <UserRound className="h-4 w-4" />
                  Cliente
                </div>
                <p className="mt-2 font-semibold">{clientName || "Cliente sin nombre"}</p>
                <p className="mt-1 text-sm text-muted-foreground">CI: {caseDetail.client?.identification ?? "—"}</p>
              </div>
              <div className="rounded-xl border border-border/50 p-4">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Mail className="h-4 w-4" />
                  Contacto
                </div>
                <p className="mt-2 text-sm">{caseDetail.client?.email ?? "Sin email"}</p>
                <p className="mt-1 text-sm text-muted-foreground">{caseDetail.client?.phone ?? "Sin teléfono"}</p>
              </div>
              <div className="rounded-xl border border-border/50 p-4 sm:col-span-2">
                <p className="text-sm font-medium">Descripción</p>
                <p className="mt-2 text-sm text-muted-foreground">{mockOverrides.description ?? caseDetail.description ?? "Sin descripción"}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Ajustes del caso</CardTitle>
              {/* <CardDescription>Materia, prioridad y descripción. Si update falla, se conserva localmente en mock.</CardDescription> */}
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-sm font-medium">Materia</p>
                  <Select value={subjectId} onValueChange={setSubjectId}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Selecciona materia" />
                    </SelectTrigger>
                    <SelectContent>
                      {(subjects as ApiSubject[]).map((subject) => (
                        <SelectItem key={subject.id} value={String(subject.id)}>
                          {subject.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Prioridad</p>
                  <Select value={priority} onValueChange={(value) => setPriority(value as Priority)}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="baja">Baja</SelectItem>
                      <SelectItem value="media">Media</SelectItem>
                      <SelectItem value="alta">Alta</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Descripción</p>
                <Textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={5} />
              </div>
              <Button onClick={handleSaveCase} disabled={updateMutation.isPending}>
                <Save className="h-4 w-4" />
                Guardar ajustes
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Relaciones del caso</CardTitle>
              <CardDescription>Resumen del padre o de los hijos con acceso directo a cada detalle.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {caseDetail.parent ? (
                <div className="rounded-xl border border-border/50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium">Caso padre</p>
                      <p className="text-sm text-muted-foreground">{caseDetail.parent.code ?? `CASE-${caseDetail.parent.id}`}</p>
                    </div>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/admin/case/${caseDetail.parent.id}`}>Ver detalle</Link>
                    </Button>
                  </div>
                </div>
              ) : null}
              {(caseDetail.sub_cases?.length ?? 0) > 0 ? (
                <div className="space-y-3">
                  {caseDetail.sub_cases?.map((subCase) => (
                    <div key={subCase.id} className="rounded-xl border border-border/50 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-medium">{subCase.code ?? `SUB-${subCase.id}`}</p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            Estado: {subCase.status ?? "Sin estado"} · Prioridad: {subCase.priority ?? "Sin prioridad"}
                          </p>
                        </div>
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/admin/case/${subCase.id}`}>Abrir subcaso</Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
              {!caseDetail.parent && (caseDetail.sub_cases?.length ?? 0) === 0 ? (
                <p className="text-sm text-muted-foreground">Este caso todavía no tiene vínculos padre/hijo.</p>
              ) : null}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Asignación</CardTitle>
              {/* <CardDescription>Usa assignLawyer cuando esté disponible; si falla, se refleja localmente.</CardDescription> */}
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-xl border border-border/50 p-3">
                <p className="text-sm text-muted-foreground">Abogado actual</p>
                <p className="font-medium">{displayedLawyer?.name ?? "Sin asignar"}</p>
              </div>
              <Select value={lawyerId} onValueChange={setLawyerId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={lawyersLoading ? "Cargando abogados..." : "Selecciona abogado"} />
                </SelectTrigger>
                <SelectContent>
                  {lawyers.map((lawyer) => (
                    <SelectItem key={lawyer.id} value={lawyer.id}>
                      {lawyer.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Textarea
                value={assignObservations}
                onChange={(event) => setAssignObservations(event.target.value)}
                placeholder="Observaciones de asignación"
                rows={3}
              />
              <Button onClick={handleAssignLawyer} disabled={assignMutation.isPending || !lawyerId}>
                Asignar abogado
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Cambio de estado</CardTitle>
              {/* <CardDescription>El endpoint de status sí existe; si falla, se conserva como mock local.</CardDescription> */}
            </CardHeader>
            <CardContent className="space-y-3">
              <Select value={statusValue} onValueChange={setStatusValue}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecciona un estado" />
                </SelectTrigger>
                <SelectContent>
                  {CASE_STATUS_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={String(option.value)}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Textarea
                value={statusObservation}
                onChange={(event) => setStatusObservation(event.target.value)}
                placeholder="Observación del cambio de estado"
                rows={4}
              />
              <Button onClick={handleChangeStatus} disabled={statusMutation.isPending}>
                Actualizar estado
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Actividad</CardTitle>
              {/* <CardDescription>Historial del caso desde timeline-status-case con fallback local si aún no hay registros.</CardDescription> */}
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border/50 bg-muted/30 p-3">
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">Eventos</p>
                  <p className="mt-1 text-2xl font-semibold text-foreground">{timeline.length}</p>
                  <p className="text-xs text-muted-foreground">Historial cargado para este caso</p>
                </div>
                <div className="rounded-xl border border-border/50 bg-muted/30 p-3">
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">Último movimiento</p>
                  <p className="mt-1 line-clamp-1 text-sm font-semibold text-foreground">
                    {latestTimelineItem?.title ?? "Sin actividad"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {latestTimelineItem ? formatDateTime(latestTimelineItem.timestamp) : "Aún no hay registros"}
                  </p>
                </div>
              </div>
              {timelineLoading && timeline.length === 0 ? (
                <div className="space-y-3">
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                </div>
              ) : null}
              {timeline.length > 0 ? (
                <div className="overflow-hidden rounded-2xl border border-border/50 bg-muted/15">
                  <div className="flex items-center justify-between gap-3 border-b border-border/50 px-4 py-3">
                    <p className="text-sm font-medium text-foreground">Línea de tiempo</p>
                    <p className="text-xs text-muted-foreground">Scroll interno para mantener estable la vista</p>
                  </div>
                  <ScrollArea className="h-105">
                    <div className="space-y-3 p-4">
                      {timeline.map((item, index) => (
                        <div key={item.id} className="relative rounded-xl border border-border/50 bg-background px-4 py-3 pl-8 shadow-sm">
                          {index !== timeline.length - 1 ? (
                            <div className="absolute left-3.25 top-8 h-[calc(100%-1rem)] w-px bg-border/80" />
                          ) : null}
                          <div className="absolute left-2 top-4 h-3 w-3 rounded-full border-2 border-background bg-petroleo" />
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-semibold text-foreground">{item.title}</p>
                                {item.isMock ? <Badge variant="outline">Mock</Badge> : null}
                              </div>
                              <p className="text-sm leading-5 text-muted-foreground">{item.description}</p>
                            </div>
                            <p className="shrink-0 text-[11px] text-muted-foreground">{formatDateTime(item.timestamp)}</p>
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            {item.createdBy ? <span>Registrado por {item.createdBy}</span> : null}
                            {!item.createdBy ? <span>Sin usuario registrado</span> : null}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              ) : null}
              {!timelineLoading && timeline.length === 0 ? (
                <p className="text-sm text-muted-foreground">Este caso aún no tiene movimientos registrados.</p>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}