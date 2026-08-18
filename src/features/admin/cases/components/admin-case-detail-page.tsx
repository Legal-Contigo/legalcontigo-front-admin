"use client";

import * as React from "react";
import { UserCheck } from "lucide-react";
import { toast } from "sonner";
import {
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
import { useEstimatesList } from "@/shared/hooks/use-estimates";
import {
  useAssignCaseLawyerMutation,
  useCaseApiDetail,
  useCasesList,
  useCaseLawyerHistory,
  useCaseTimeline,
  useChangeCaseStatusMutation,
  useUpdateCaseMutation,
  mapCaseTimelineToFeedItems,
  mapLawyerHistoryToFeedItems,
} from "@/shared/hooks/use-cases";
import { handleActionError } from "@/shared/lib/forms";
import type { ApiSubject } from "@/shared/lib/api/types";
import type { Priority } from "@/shared/lib/types";
import { CaseDetailHeader } from "./case-detail-header";
import { CaseDetailProgress } from "./case-detail-progress";
import { CaseDetailInfoCards } from "./case-detail-info-cards";
import { CaseDetailOperations } from "./case-detail-operations";
import { CaseDetailTimeline } from "./case-detail-timeline";
import { CaseDetailRelations } from "./case-detail-relations";
import { CaseDetailEstimates } from "./case-detail-estimates";
import type { CaseDetailAssignmentSubmitPayload } from "./case-detail-assignment-dialog";

interface AdminCaseDetailPageProps {
  caseId: string;
}

interface SettingsPayload {
  subjectId: string;
  priority: Priority;
  description: string;
}

function sortActivities(items: CaseActivityItem[]) {
  return [...items].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );
}

function isLawyerActivity(item: CaseActivityItem) {
  const searchableText = `${item.title} ${item.description}`.toLowerCase();
  return searchableText.includes("abogado");
}

export function AdminCaseDetailPage({ caseId }: AdminCaseDetailPageProps) {
  const { data, isLoading, error } = useCaseApiDetail(caseId);
  const { data: timelineResponse, isLoading: statusTimelineLoading } = useCaseTimeline(caseId);
  const { data: lawyerHistoryResponse, isLoading: lawyerTimelineLoading } = useCaseLawyerHistory(caseId);
  const { lawyers } = useApiLawyerOptions();
  const { data: subjectsResponse } = useSubjects({ remove_pagination: 1 });
  const { data: acceptedEstimatesResponse } = useEstimatesList({ per_page: 100, status: 3 });
  const updateMutation = useUpdateCaseMutation(caseId);
  const assignMutation = useAssignCaseLawyerMutation(caseId);
  const statusMutation = useChangeCaseStatusMutation(caseId);

  const [localEvents, setLocalEvents] = React.useState<CaseActivityItem[]>([]);
  const [mockOverrides, setMockOverrides] = React.useState<{
    description?: string;
    priority?: Priority;
    subjectName?: string | null;
    lawyerId?: string;
    lawyerName?: string;
    lawyerIdentification?: string | null;
    lawyerOnDuty?: boolean;
    statusLabel?: string;
  }>({});

  const caseDetail = data?.data;
  const subjects = React.useMemo(() => (subjectsResponse?.data ?? []) as ApiSubject[], [subjectsResponse?.data]);
  const acceptedEstimates = React.useMemo(
    () => (Array.isArray(acceptedEstimatesResponse) ? acceptedEstimatesResponse : acceptedEstimatesResponse?.data ?? []),
    [acceptedEstimatesResponse],
  );
  const inferredParentCode = React.useMemo(() => {
    if (!caseDetail || caseDetail.parent_id || caseDetail.parent || !caseDetail.code) {
      return null;
    }

    const estimate = acceptedEstimates.find(
      (item) => item.belong_to_case === caseDetail.code && item.come_from_case,
    );

    return estimate?.come_from_case ?? null;
  }, [acceptedEstimates, caseDetail]);
  const { data: inferredParentCasesResponse } = useCasesList({
    per_page: 20,
    search: inferredParentCode ?? "__no_parent_case__",
  });
  const resolvedParentCase = React.useMemo(() => {
    if (caseDetail?.parent_id || caseDetail?.parent) {
      return {
        id: caseDetail.parent_id ?? caseDetail.parent?.id ?? 0,
        code: caseDetail.parent?.code ?? null,
      };
    }

    if (!inferredParentCode) {
      return null;
    }

    const candidates = inferredParentCasesResponse?.data ?? [];
    const inferredParent = candidates.find((item) => item.code === inferredParentCode);

    return inferredParent
      ? {
          id: inferredParent.id,
          code: inferredParent.code ?? inferredParentCode,
        }
      : null;
  }, [caseDetail?.parent, caseDetail?.parent_id, inferredParentCasesResponse?.data, inferredParentCode]);

  // Derived display values
  const displayedSubjectName = mockOverrides.subjectName ?? caseDetail?.subject ?? null;
  const displayedPriority = mockOverrides.priority ?? (caseDetail ? mapApiPriorityToUi(caseDetail.priority) : null);
  const displayedStatus = mockOverrides.statusLabel ?? caseDetail?.status ?? null;
  const displayedDescription = mockOverrides.description ?? caseDetail?.description ?? null;
  const statusBadge = mapApiStatusToUi(displayedStatus);
  const subjectBadge = mapApiSubjectToUi(displayedSubjectName);
  const displayedSubjectId = React.useMemo(
    () => String(getSubjectIdByName(subjects, displayedSubjectName) ?? ""),
    [displayedSubjectName, subjects],
  );

  const displayedLawyer = React.useMemo(() => {
    const targetId = mockOverrides.lawyerId ?? (caseDetail?.lawyer?.id ? String(caseDetail.lawyer.id) : null);
    if (!targetId) return null;

    const matchedOption = lawyers.find(
      (lawyer) => lawyer.id === targetId || lawyer.userId === targetId || lawyer.backendLawyerId === targetId,
    );
    const isCurrentCaseLawyer = caseDetail?.lawyer ? String(caseDetail.lawyer.id) === targetId : false;
    const caseLawyerName = isCurrentCaseLawyer
      ? [caseDetail?.lawyer?.name, caseDetail?.lawyer?.last_name].filter(Boolean).join(" ")
      : "";

    return {
      id: matchedOption?.id ?? targetId,
      name: matchedOption?.name ?? mockOverrides.lawyerName ?? caseLawyerName ?? "Abogado asignado",
      identification:
        matchedOption?.identification ??
        mockOverrides.lawyerIdentification ??
        (isCurrentCaseLawyer ? caseDetail?.lawyer?.identification ?? null : null),
      isOnDuty: matchedOption?.isOnDuty ?? mockOverrides.lawyerOnDuty ?? false,
    };
  }, [
    caseDetail,
    lawyers,
    mockOverrides.lawyerId,
    mockOverrides.lawyerIdentification,
    mockOverrides.lawyerName,
    mockOverrides.lawyerOnDuty,
  ]);

  const lawyerTimeline = React.useMemo(() => {
    const lawyerItems = mapLawyerHistoryToFeedItems(lawyerHistoryResponse?.data ?? []);
    const localLawyerEvents = localEvents.filter(isLawyerActivity);

    if (lawyerItems.length === 0 && localLawyerEvents.length === 0 && displayedLawyer) {
      return [
        {
          id: `lawyer-current-${caseId}`,
          title: "Abogado actual",
          description: displayedLawyer.identification
            ? `${displayedLawyer.name} · CI: ${displayedLawyer.identification}`
            : displayedLawyer.name,
          timestamp: new Date().toISOString(),
          isMock: true,
        },
      ];
    }

    return sortActivities([...lawyerItems, ...localLawyerEvents]);
  }, [caseId, displayedLawyer, lawyerHistoryResponse?.data, localEvents]);

  const statusTimeline = React.useMemo(() => {
    const caseTimelineItems = mapCaseTimelineToFeedItems(timelineResponse?.data ?? []);
    const localStatusEvents = localEvents.filter((item) => !isLawyerActivity(item));

    if (caseTimelineItems.length === 0 && localStatusEvents.length === 0 && displayedStatus) {
      return [
        {
          id: `status-current-${caseId}`,
          title: displayedStatus,
          description: "Estado actual del caso.",
          timestamp: new Date().toISOString(),
          isMock: true,
        },
      ];
    }

    return sortActivities([...caseTimelineItems, ...localStatusEvents]);
  }, [caseId, displayedStatus, localEvents, timelineResponse?.data]);

  // Handlers
  async function handleSaveCase({ subjectId, priority, description }: SettingsPayload): Promise<boolean> {
    if (!caseDetail) return false;
    const selected = subjects.find((s) => String(s.id) === subjectId);
    const nextSubject = selected?.name ?? displayedSubjectName;
    try {
      await updateMutation.mutateAsync({ client_id: caseDetail.client?.id, subject_id: subjectId || undefined, priority: mapUiPriorityToApi(priority), description });
      setMockOverrides((c) => ({ ...c, description, priority, subjectName: nextSubject }));
      toast.success("Caso actualizado en backend");
      return true;
    } catch (err) {
      setMockOverrides((c) => ({ ...c, description, priority, subjectName: nextSubject }));
      setLocalEvents((c) => [{ id: `update-${Date.now()}`, title: "Actualización en modo mock", description: "Cambios reflejados localmente.", timestamp: new Date().toISOString(), isMock: true }, ...c]);
      handleActionError(err, "No se pudo actualizar el caso en el backend.");
      toast.info("Update reflejado localmente como mock");
      return true;
    }
  }

  async function handleAssignLawyer({ lawyerId, observations, selectedLawyer }: CaseDetailAssignmentSubmitPayload): Promise<boolean> {
    try {
      await assignMutation.mutateAsync({ lawyer_id: Number(lawyerId), since: new Date().toISOString(), observations: observations || undefined });
      setMockOverrides((current) => ({
        ...current,
        lawyerId,
        lawyerName: selectedLawyer?.name,
        lawyerIdentification: selectedLawyer?.identification ?? null,
        lawyerOnDuty: selectedLawyer?.isOnDuty ?? false,
      }));
      toast.success("Abogado asignado correctamente");
      return true;
    } catch (err) {
      handleActionError(err, "No se pudo asignar el abogado.");
      return false;
    }
  }

  async function handleCancelCase(): Promise<boolean> {
    if (statusBadge === "cancelado" || statusBadge === "finalizado") return false;

    try {
      await statusMutation.mutateAsync({ status: 6, observation: null });
      setMockOverrides((c) => ({ ...c, statusLabel: "Cancelado" }));
      toast.success("Caso cancelado correctamente");
      return true;
    } catch (err) {
      setMockOverrides((c) => ({ ...c, statusLabel: "Cancelado" }));
      setLocalEvents((c) => [{ id: `status-${Date.now()}`, title: "Caso cancelado", description: "La cancelación se reflejó localmente en la interfaz.", timestamp: new Date().toISOString(), isMock: true }, ...c]);
      handleActionError(err, "No se pudo cancelar el caso en el backend.");
      toast.info("Cancelación reflejada localmente");
      return true;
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
        parentCase={resolvedParentCase}
        statusBadge={statusBadge}
        displayedStatus={displayedStatus}
        displayedPriority={displayedPriority}
        subjectBadge={subjectBadge}
        displayedSubjectName={displayedSubjectName}
        actions={(
          <CaseDetailOperations
            caseCode={caseDetail.code ?? `CASE-${caseDetail.id}`}
            initialSubjectId={displayedSubjectId}
            subjects={subjects}
            initialPriority={displayedPriority ?? "baja"}
            initialDescription={displayedDescription ?? ""}
            onSettingsSubmit={handleSaveCase}
            settingsPending={updateMutation.isPending}
            status={statusBadge}
            onCancelCase={handleCancelCase}
            cancelPending={statusMutation.isPending}
          />
        )}
      />

      <CaseDetailProgress displayedStatus={displayedStatus} />

      <CaseDetailInfoCards
        caseDetail={caseDetail}
        displayedDescription={displayedDescription}
        displayedLawyer={displayedLawyer}
        initialLawyerId={displayedLawyer?.id ?? ""}
        assignPending={assignMutation.isPending}
        onAssignSubmit={handleAssignLawyer}
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="min-w-0">
          <CaseDetailRelations caseDetail={caseDetail} parentCase={resolvedParentCase} />
        </div>

        <div className="min-w-0">
          <CaseDetailEstimates caseDetail={caseDetail} />
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="min-w-0">
          <CaseDetailTimeline
            timeline={lawyerTimeline}
            timelineLoading={lawyerTimelineLoading}
            title="Timeline de abogados"
            description="Asignaciones y cambios del responsable legal."
            emptyMessage="Sin movimientos de abogados registrados."
            icon={UserCheck}
            iconClassName="bg-info/10 text-info"
          />
        </div>

        <div className="min-w-0">
          <CaseDetailTimeline
            timeline={statusTimeline}
            timelineLoading={statusTimelineLoading}
            title="Estatus del caso"
            description="Cambios de estado y eventos operativos del caso."
            emptyMessage="Sin cambios de estado registrados."
          />
        </div>
      </div>
    </div>
  );
}