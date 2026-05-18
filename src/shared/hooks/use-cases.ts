"use client";

import { useMemo } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  assignCaseLawyer,
  changeCaseStatus,
  createCase,
  getCase,
  getCaseLawyerHistory,
  getClientCaseHistory,
  getClientCases,
  getCaseTimeline,
  getCases,
  getCasesActivity,
  getCasesStats,
  getLawyerCaseHistory,
  getLawyerCases,
  updateCase,
} from "@/shared/lib/api/cases";
import { getSubCase, getSubCases } from "@/shared/lib/api/sub-cases";
import { queryKeys } from "@/shared/lib/query-keys";
import { useCasesStore } from "@/shared/stores/cases-store";
import type {
  ApiCaseActivity,
  ApiCaseLawyerHistory,
  ApiCaseTimelineItem,
  ApiPortalCaseListItem,
  ApiSubCaseTimelineItem,
  AssignCaseLawyerRequestApi,
  CaseActivityParams,
  CasesListParams,
  ChangeCaseStatusRequestApi,
  CreateCaseRequestApi,
  PortalCasesParams,
  SubCasesListParams,
  UpdateCaseRequestApi,
} from "@/shared/lib/api/types";

export function useCasesStats() {
  const query = useQuery({
    queryKey: queryKeys.cases.stats(),
    queryFn: () => getCasesStats(),
  });

  const stats = useMemo(() => {
    const apiStats = query.data?.data;

    if (!apiStats) {
      return {
        total: 0,
        pending: 0,
        inProgress: 0,
        completed: 0,
        source: "loading" as const,
      };
    }

    return {
      total: apiStats.total_cases,
      pending: apiStats.pending_cases,
      completed: apiStats.finished_cases,
      inProgress: Math.max(apiStats.total_cases - apiStats.pending_cases - apiStats.finished_cases, 0),
      source: "api" as const,
    };
  }, [query.data?.data]);

  return {
    ...query,
    stats,
  };
}

export function useCasesList(params?: CasesListParams) {
  return useQuery({
    queryKey: queryKeys.cases.list(params),
    queryFn: () => getCases(params),
    placeholderData: keepPreviousData,
  });
}

export function useClientCasesList(params?: PortalCasesParams) {
  return useQuery({
    queryKey: queryKeys.client.cases.list(params),
    queryFn: () => getClientCases(params),
    placeholderData: keepPreviousData,
  });
}

export function useClientCaseHistory(params?: PortalCasesParams) {
  return useQuery({
    queryKey: queryKeys.client.cases.history(params),
    queryFn: () => getClientCaseHistory(params),
    placeholderData: keepPreviousData,
  });
}

export function useLawyerCasesList(params?: PortalCasesParams) {
  return useQuery({
    queryKey: queryKeys.lawyer.cases.list(params),
    queryFn: () => getLawyerCases(params),
    placeholderData: keepPreviousData,
  });
}

export function useLawyerCaseHistory(params?: PortalCasesParams) {
  return useQuery({
    queryKey: queryKeys.lawyer.cases.history(params),
    queryFn: () => getLawyerCaseHistory(params),
    placeholderData: keepPreviousData,
  });
}

export function useCaseApiDetail(caseId: string) {
  return useQuery({
    queryKey: queryKeys.cases.detail(caseId),
    queryFn: () => getCase(caseId),
    enabled: Boolean(caseId),
  });
}

export function useSubCasesList(params?: SubCasesListParams) {
  return useQuery({
    queryKey: queryKeys.subCases.list(params),
    queryFn: () => getSubCases(params),
    placeholderData: keepPreviousData,
  });
}

export function useSubCaseApiDetail(subCaseId: string) {
  return useQuery({
    queryKey: queryKeys.subCases.detail(subCaseId),
    queryFn: () => getSubCase(subCaseId),
    enabled: Boolean(subCaseId),
  });
}

export function useCasesActivity(params?: CaseActivityParams) {
  return useQuery({
    queryKey: queryKeys.cases.activity(params),
    queryFn: () => getCasesActivity(params),
  });
}

export function useCaseTimeline(caseId: string) {
  return useQuery({
    queryKey: queryKeys.cases.timeline(caseId),
    queryFn: () => getCaseTimeline(caseId),
    enabled: Boolean(caseId),
  });
}

export function useCaseLawyerHistory(caseId: string) {
  return useQuery({
    queryKey: queryKeys.cases.lawyerHistory(caseId),
    queryFn: () => getCaseLawyerHistory(caseId),
    enabled: Boolean(caseId),
  });
}

export function mapLawyerHistoryToFeedItems(items: ApiCaseLawyerHistory[]) {
  return items.map((item) => {
    const lawyerName = item.lawyer?.name ?? "Desconocido";
    const since = item.since ? new Date(item.since).toLocaleDateString("es-VE", { year: "numeric", month: "short", day: "numeric" }) : null;
    const until = item.until ? new Date(item.until).toLocaleDateString("es-VE", { year: "numeric", month: "short", day: "numeric" }) : null;

    let description = `Abogado: ${lawyerName}`;
    if (since && until) {
      description += ` · Desde ${since} hasta ${until}`;
    } else if (since) {
      description += ` · Desde ${since} (activo)`;
    }
    if (item.observations) {
      description += ` — ${item.observations}`;
    }

    return {
      id: `lawyer-history-${item.id}`,
      title: until ? "Cambio de abogado" : "Abogado asignado",
      description,
      timestamp: item.created_at ?? item.since ?? new Date().toISOString(),
      createdBy: item.created_by,
      isMock: false,
    };
  });
}

export function mapCaseActivityToChartData(activity: ApiCaseActivity[]) {
  return activity.map((item) => ({
    date: item.date ?? "",
    nuevos: item.new,
    finalizados: item.finished,
  }));
}

export function mapCaseTimelineToFeedItems(items: ApiCaseTimelineItem[]) {
  return items.map((item) => ({
    id: String(item.id),
    title: item.status ?? "Movimiento de caso",
    description: item.observations ?? item.case ?? "Sin observaciones",
    timestamp: item.created_at ?? new Date().toISOString(),
    createdBy: item.created_by,
    isMock: false,
  }));
}

export function mapSubCaseTimelineToFeedItems(items: ApiSubCaseTimelineItem[]) {
  return items.map((item) => ({
    id: String(item.id),
    title: item.status ?? "Movimiento de subcaso",
    description: item.observations ?? "Sin observaciones",
    timestamp: item.created_at ?? new Date().toISOString(),
    isMock: false,
  }));
}

export function useUpdateCaseMutation(caseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateCaseRequestApi) => updateCase(caseId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cases.detail(caseId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.cases.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.cases.stats() });
      queryClient.invalidateQueries({ queryKey: queryKeys.cases.timeline(caseId) });
    },
  });
}

export function useChangeCaseStatusMutation(caseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ChangeCaseStatusRequestApi) => changeCaseStatus(caseId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cases.detail(caseId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.cases.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.cases.stats() });
      queryClient.invalidateQueries({ queryKey: queryKeys.cases.activity() });
      queryClient.invalidateQueries({ queryKey: queryKeys.cases.timeline(caseId) });
    },
  });
}

export function useAssignCaseLawyerMutation(caseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AssignCaseLawyerRequestApi) => assignCaseLawyer(caseId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cases.detail(caseId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.cases.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.cases.stats() });
      queryClient.invalidateQueries({ queryKey: queryKeys.cases.timeline(caseId) });
    },
  });
}

export function useCreateCaseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCaseRequestApi) => createCase(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.client.cases.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.client.account.stats() });
      queryClient.invalidateQueries({ queryKey: queryKeys.cases.lists() });
    },
  });
}

export function mapPortalCaseStatus(status: ApiPortalCaseListItem["status"]) {
  const normalized = status?.trim().toLowerCase();

  switch (normalized) {
    case "pendiente":
    case "por_asignar":
      return "por_asignar" as const;
    case "asignado":
      return "asignado" as const;
    case "recibido":
      return "recibido" as const;
    case "en llamada":
    case "en_llamada":
      return "en_llamada" as const;
    case "finalizado":
      return "finalizado" as const;
    case "cancelado":
      return "cancelado" as const;
    case "rechazado":
      return "rechazado" as const;
    case "transferido":
      return "transferido" as const;
    case "enviar presupuesto":
    case "enviar_presupuesto":
      return "enviar_presupuesto" as const;
    case "en espera de aprobación":
    case "en espera de aprobacion":
    case "en_espera_aprobacion":
      return "en_espera_aprobacion" as const;
    case "en ejecución":
    case "en ejecucion":
    case "en_ejecucion":
      return "en_ejecucion" as const;
    default:
      return "por_asignar" as const;
  }
}

export function mapPortalCasePriority(priority: ApiPortalCaseListItem["priority"]) {
  switch ((priority ?? "").trim().toLowerCase()) {
    case "alta":
    case "high":
      return "alta" as const;
    case "media":
    case "medium":
      return "media" as const;
    case "baja":
    case "low":
      return "baja" as const;
    default:
      return "baja" as const;
  }
}

/**
 * Hook principal para consumir y mutar la BD simulada de casos.
 * Reemplazar por llamadas reales al backend cuando estén listas.
 */
export function useCases() {
  const cases = useCasesStore((s) => s.cases);
  const assignLawyer = useCasesStore((s) => s.assignLawyer);
  const unassignLawyer = useCasesStore((s) => s.unassignLawyer);
  const changePriority = useCasesStore((s) => s.changePriority);
  const changeSubject = useCasesStore((s) => s.changeSubject);
  const updateCase = useCasesStore((s) => s.updateCase);
  const addCase = useCasesStore((s) => s.addCase);
  const deleteCase = useCasesStore((s) => s.deleteCase);
  const getLawyers = useCasesStore((s) => s.getLawyers);
  const getLawyerById = useCasesStore((s) => s.getLawyerById);

  return {
    cases,
    assignLawyer,
    unassignLawyer,
    changePriority,
    changeSubject,
    updateCase,
    addCase,
    deleteCase,
    getLawyers,
    getLawyerById,
  };
}

/**
 * Hook para la vista del abogado — filtra por assigneeId automáticamente.
 */
export function useLawyerCases(
  lawyerId: string | undefined,
  userRole?: string,
) {
  const cases = useCasesStore((s) => s.cases);
  const markAsReceived = useCasesStore((s) => s.markAsReceived);
  const scheduleCall = useCasesStore((s) => s.scheduleCall);
  const markCallCompleted = useCasesStore((s) => s.markCallCompleted);
  const markCallMissed = useCasesStore((s) => s.markCallMissed);
  const requestHelp = useCasesStore((s) => s.requestHelp);
  const finalizeCase = useCasesStore((s) => s.finalizeCase);

  void userRole;

  const myCases = lawyerId
    ? cases.filter((c) => c.assigneeId === lawyerId)
    : [];

  return {
    cases: myCases,
    markAsReceived,
    scheduleCall,
    markCallCompleted,
    markCallMissed,
    requestHelp,
    finalizeCase,
  };
}

/**
 * Hook para obtener un caso individual por ID con sus actividades.
 */
export function useCaseDetail(caseId: string) {
  const getCaseById = useCasesStore((s) => s.getCaseById);
  const getActivitiesForCase = useCasesStore((s) => s.getActivitiesForCase);
  const getLawyerById = useCasesStore((s) => s.getLawyerById);
  const assignLawyer = useCasesStore((s) => s.assignLawyer);
  const changePriority = useCasesStore((s) => s.changePriority);
  const changeSubject = useCasesStore((s) => s.changeSubject);
  const markAsReceived = useCasesStore((s) => s.markAsReceived);
  const scheduleCall = useCasesStore((s) => s.scheduleCall);
  const markCallCompleted = useCasesStore((s) => s.markCallCompleted);
  const markCallMissed = useCasesStore((s) => s.markCallMissed);
  const requestHelp = useCasesStore((s) => s.requestHelp);
  const finalizeCase = useCasesStore((s) => s.finalizeCase);

  const caseData = getCaseById(caseId);
  const activities = getActivitiesForCase(caseId);
  const assignedLawyer = caseData?.assigneeId
    ? getLawyerById(caseData.assigneeId)
    : undefined;

  return {
    caseData,
    activities,
    assignedLawyer,
    assignLawyer,
    changePriority,
    changeSubject,
    markAsReceived,
    scheduleCall,
    markCallCompleted,
    markCallMissed,
    requestHelp,
    finalizeCase,
  };
}
