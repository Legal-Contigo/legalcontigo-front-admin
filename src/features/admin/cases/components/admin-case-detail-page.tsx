"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  buildCaseActivityFeed,
  CASE_STATUS_OPTIONS,
  getCaseStatusOptionByLabel,
  getSubjectIdByName,
  mapApiPriorityToUi,
  mapApiStatusToUi,
  mapApiSubjectToUi,
  mapUiPriorityToApi,
  type CaseActivityItem,
} from "@/features/admin/cases/lib/case-api-mappers";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useApiLawyerOptions } from "@/shared/hooks/use-api-lawyer-options";
import { useSubjects } from "@/shared/hooks/use-catalogs";
import {
  useAssignCaseLawyerMutation,
  useCaseApiDetail,
  useCaseLawyerHistory,
  useCaseTimeline,
  useChangeCaseStatusMutation,
  useUpdateCaseMutation,
  mapCaseTimelineToFeedItems,
  mapLawyerHistoryToFeedItems,
} from "@/shared/hooks/use-cases";
import { ApiError } from "@/shared/lib/api/client";
import type { ApiSubject } from "@/shared/lib/api/types";
import type { Priority } from "@/shared/lib/types";
import { CaseDetailHeader } from "./case-detail-header";
import { CaseDetailProgress } from "./case-detail-progress";
import { CaseDetailInfoCards } from "./case-detail-info-cards";
import { CaseDetailSettings } from "./case-detail-settings";
import { CaseDetailAssignment } from "./case-detail-assignment";
import { CaseDetailStatus } from "./case-detail-status";
import { CaseDetailTimeline } from "./case-detail-timeline";
import { CaseDetailRelations } from "./case-detail-relations";
import { CaseDetailEstimates } from "./case-detail-estimates";

interface AdminCaseDetailPageProps {
  caseId: string;
}

function getLawyerOptionValue(
  lawyers: Array<{ id: string; userId?: string; backendLawyerId?: string }>,
  rawId: string | number | null | undefined,
) {
  if (rawId === null || rawId === undefined || rawId === "") return "";
  const normalizedId = String(rawId);
  const matched = lawyers.find(
    (l) => l.id === normalizedId || l.userId === normalizedId || l.backendLawyerId === normalizedId,
  );
  return matched?.id ?? normalizedId;
}

export function AdminCaseDetailPage({ caseId }: AdminCaseDetailPageProps) {
  const { data, isLoading, error } = useCaseApiDetail(caseId);
  const { data: timelineResponse, isLoading: timelineLoading } = useCaseTimeline(caseId);
  const { data: lawyerHistoryResponse } = useCaseLawyerHistory(caseId);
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
    description?: string; priority?: Priority; subjectName?: string | null; lawyerId?: string; statusLabel?: string;
  }>({});
  const hydratedRef = React.useRef<string | null>(null);

  const caseDetail = data?.data;
  const subjects = React.useMemo(() => (subjectsResponse?.data ?? []) as ApiSubject[], [subjectsResponse?.data]);

  // Hydration effects
  React.useEffect(() => {
    if (!caseDetail) return;
    const id = String(caseDetail.id);
    if (hydratedRef.current === id) return;
    setDescription(mockOverrides.description ?? caseDetail.description ?? "");
    setPriority(mockOverrides.priority ?? mapApiPriorityToUi(caseDetail.priority) ?? "baja");
    setLawyerId(getLawyerOptionValue(lawyers, mockOverrides.lawyerId ?? caseDetail.lawyer?.id ?? ""));
    setStatusValue(String(getCaseStatusOptionByLabel(mockOverrides.statusLabel ?? caseDetail.status)?.value ?? 1));
    hydratedRef.current = id;
  }, [caseDetail, lawyers, mockOverrides.description, mockOverrides.lawyerId, mockOverrides.priority, mockOverrides.statusLabel]);

  React.useEffect(() => {
    if (!caseDetail || subjects.length === 0) return;
    setSubjectId((cur) => cur || String(getSubjectIdByName(subjects, mockOverrides.subjectName ?? caseDetail.subject) ?? ""));
  }, [caseDetail, mockOverrides.subjectName, subjects]);

  // Derived display values
  const displayedSubjectName = mockOverrides.subjectName ?? caseDetail?.subject ?? null;
  const displayedPriority = mockOverrides.priority ?? (caseDetail ? mapApiPriorityToUi(caseDetail.priority) : null);
  const displayedStatus = mockOverrides.statusLabel ?? caseDetail?.status ?? null;
  const displayedDescription = mockOverrides.description ?? caseDetail?.description ?? null;

  const selectedLawyer = React.useMemo(() => lawyers.find((l) => l.id === lawyerId), [lawyerId, lawyers]);
  const displayedLawyer = React.useMemo(() => {
    const targetId = mockOverrides.lawyerId ?? (caseDetail?.lawyer?.id ? String(caseDetail.lawyer.id) : null);
    if (!targetId) return undefined;
    return lawyers.find((l) => l.id === targetId || l.userId === targetId || l.backendLawyerId === targetId);
  }, [caseDetail?.lawyer, lawyers, mockOverrides.lawyerId]);

  const timeline = React.useMemo(() => {
    const api = timelineResponse?.data ?? [];
    const lawyerHistory = lawyerHistoryResponse?.data ?? [];
    const lawyerItems = mapLawyerHistoryToFeedItems(lawyerHistory);
    if (api.length > 0) {
      return [...localEvents, ...mapCaseTimelineToFeedItems(api), ...lawyerItems].sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
      );
    }
    const base = caseDetail ? buildCaseActivityFeed(caseDetail, localEvents) : localEvents;
    return [...base, ...lawyerItems].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );
  }, [caseDetail, localEvents, timelineResponse?.data, lawyerHistoryResponse?.data]);

  // Handlers
  async function handleSaveCase() {
    if (!caseDetail) return;
    const selected = subjects.find((s) => String(s.id) === subjectId);
    const nextSubject = selected?.name ?? displayedSubjectName;
    try {
      await updateMutation.mutateAsync({ client_id: caseDetail.client?.id, subject_id: subjectId || undefined, priority: mapUiPriorityToApi(priority), description });
      setMockOverrides((c) => ({ ...c, description, priority, subjectName: nextSubject }));
      toast.success("Caso actualizado en backend");
    } catch {
      setMockOverrides((c) => ({ ...c, description, priority, subjectName: nextSubject }));
      setLocalEvents((c) => [{ id: `update-${Date.now()}`, title: "Actualización en modo mock", description: "Cambios reflejados localmente.", timestamp: new Date().toISOString(), isMock: true }, ...c]);
      toast.info("Update reflejado localmente como mock");
    }
  }

  async function handleAssignLawyer() {
    if (!selectedLawyer) return;
    try {
      await assignMutation.mutateAsync({ lawyer_id: Number(selectedLawyer.id), since: new Date().toISOString(), observations: assignObservations || undefined });
      setMockOverrides((c) => ({ ...c, lawyerId }));
      setAssignObservations("");
      toast.success("Abogado asignado correctamente");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "No se pudo asignar el abogado.");
    }
  }

  async function handleChangeStatus() {
    const selected = CASE_STATUS_OPTIONS.find((o) => String(o.value) === statusValue);
    if (!selected) return;
    try {
      await statusMutation.mutateAsync({ status: Number(statusValue), observation: statusObservation || null });
      setMockOverrides((c) => ({ ...c, statusLabel: selected.label }));
      setStatusObservation("");
      toast.success("Estado actualizado correctamente");
    } catch {
      setMockOverrides((c) => ({ ...c, statusLabel: selected.label }));
      setLocalEvents((c) => [{ id: `status-${Date.now()}`, title: "Cambio de estado mock", description: `Estado ${selected.label} reflejado localmente.`, timestamp: new Date().toISOString(), isMock: true }, ...c]);
      toast.info("Cambio de estado reflejado localmente");
    }
  }

  // Loading / Error states
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !caseDetail) {
    return (
      <Card><CardContent className="py-10"><p className="text-sm text-muted-foreground">No se pudo cargar el detalle del caso.</p></CardContent></Card>
    );
  }

  return (
    <div className="space-y-5">
      <CaseDetailHeader
        caseDetail={caseDetail}
        statusBadge={mapApiStatusToUi(displayedStatus)}
        displayedStatus={displayedStatus}
        displayedPriority={displayedPriority}
        subjectBadge={mapApiSubjectToUi(displayedSubjectName)}
        displayedSubjectName={displayedSubjectName}
      />

      <CaseDetailProgress displayedStatus={displayedStatus} />

      <CaseDetailInfoCards caseDetail={caseDetail} displayedDescription={displayedDescription} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)]">
        <div className="space-y-5">
          <CaseDetailSettings
            subjectId={subjectId}
            onSubjectChange={setSubjectId}
            subjects={subjects}
            priority={priority}
            onPriorityChange={setPriority}
            description={description}
            onDescriptionChange={setDescription}
            onSave={handleSaveCase}
            isPending={updateMutation.isPending}
          />
          <CaseDetailRelations caseDetail={caseDetail} />
          <CaseDetailEstimates caseDetail={caseDetail} />
        </div>

        <div className="space-y-5">
          <CaseDetailAssignment
            displayedLawyerName={displayedLawyer?.name ?? null}
            lawyerId={lawyerId}
            onLawyerChange={setLawyerId}
            lawyers={lawyers}
            lawyersLoading={lawyersLoading}
            assignObservations={assignObservations}
            onObservationsChange={setAssignObservations}
            onAssign={handleAssignLawyer}
            isPending={assignMutation.isPending}
          />
          <CaseDetailStatus
            statusValue={statusValue}
            onStatusChange={setStatusValue}
            statusObservation={statusObservation}
            onObservationChange={setStatusObservation}
            onChangeStatus={handleChangeStatus}
            isPending={statusMutation.isPending}
          />
          <CaseDetailTimeline timeline={timeline} timelineLoading={timelineLoading} />
        </div>
      </div>
    </div>
  );
}