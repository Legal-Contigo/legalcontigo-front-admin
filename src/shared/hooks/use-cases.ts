"use client";

import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  assignCaseLawyer,
  changeCaseStatus,
  getCase,
  getCaseTimeline,
  getCases,
  getCasesActivity,
  getCasesStats,
  updateCase,
} from "@/shared/lib/api/cases";
import { queryKeys } from "@/shared/lib/query-keys";
import { useCasesStore } from "@/shared/stores/cases-store";
import type {
  ApiCaseActivity,
  ApiCaseTimelineItem,
  AssignCaseLawyerRequestApi,
  CaseActivityParams,
  CasesListParams,
  ChangeCaseStatusRequestApi,
  UpdateCaseRequestApi,
} from "@/shared/lib/api/types";
import type { Case, CaseStatus, Priority, CaseSubject } from "@/shared/lib/types";

function computeLocalCaseStats(cases: Case[]) {
  const total = cases.length;
  const pending = cases.filter((c) => c.status === "por_asignar").length;
  const inProgress = cases.filter(
    (c) => c.status === "asignado" || c.status === "recibido" || c.status === "en_llamada",
  ).length;
  const completed = cases.filter((c) => c.status === "finalizado").length;

  return {
    total,
    pending,
    inProgress,
    completed,
    source: "fallback" as const,
  };
}

export function useCasesStats(fallbackCases: Case[] = []) {
  const query = useQuery({
    queryKey: queryKeys.cases.stats(),
    queryFn: () => getCasesStats(),
  });

  const localStats = useMemo(
    () => computeLocalCaseStats(fallbackCases),
    [fallbackCases],
  );

  const stats = useMemo(() => {
    const apiStats = query.data?.data;

    if (!apiStats) {
      return localStats;
    }

    return {
      total: apiStats.total_cases,
      pending: apiStats.pending_cases,
      completed: apiStats.finished_cases,
      inProgress: fallbackCases.length > 0
        ? localStats.inProgress
        : Math.max(apiStats.total_cases - apiStats.pending_cases - apiStats.finished_cases, 0),
      source: "api" as const,
    };
  }, [fallbackCases.length, localStats, query.data?.data]);

  return {
    ...query,
    stats,
  };
}

export function useCasesList(params?: CasesListParams) {
  return useQuery({
    queryKey: queryKeys.cases.list(params),
    queryFn: () => getCases(params),
  });
}

export function useCaseApiDetail(caseId: string) {
  return useQuery({
    queryKey: queryKeys.cases.detail(caseId),
    queryFn: () => getCase(caseId),
    enabled: Boolean(caseId),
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
 *
 * Cuando `userRole` es "admin" o "sin_rol", muestra TODOS los casos asignados
 * (no "por_asignar") para que el admin pueda hacer demo completa de la vista.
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

  const isAdminDemo = userRole === "admin" || userRole === "sin_rol";

  const myCases = isAdminDemo
    ? cases.filter((c) => c.status !== "por_asignar")
    : lawyerId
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
