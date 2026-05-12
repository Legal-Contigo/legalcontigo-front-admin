import { apiClient } from "./client";
import type {
  ApiCaseActivity,
  ApiCaseDetail,
  ApiCaseLawyerHistory,
  ApiCaseListItem,
  ApiPortalCaseListItem,
  ApiCasesStats,
  ApiCaseTimelineItem,
  AssignCaseLawyerRequestApi,
  CaseActivityParams,
  ChangeCaseStatusRequestApi,
  CreateCaseRequestApi,
  CasesListParams,
  PortalCasesParams,
  PaginatedResponse,
  UpdateCaseRequestApi,
} from "./types";

export async function getCases(
  params?: CasesListParams,
): Promise<PaginatedResponse<ApiCaseListItem>> {
  return apiClient.get<PaginatedResponse<ApiCaseListItem>>(
    "/cases",
    params as Record<string, unknown>,
  );
}

export async function getClientCases(
  params?: PortalCasesParams,
): Promise<PaginatedResponse<ApiPortalCaseListItem>> {
  return apiClient.get<PaginatedResponse<ApiPortalCaseListItem>>(
    "/client/cases",
    params as Record<string, unknown>,
  );
}

export async function getClientCaseHistory(
  params?: PortalCasesParams,
): Promise<PaginatedResponse<ApiPortalCaseListItem>> {
  return apiClient.get<PaginatedResponse<ApiPortalCaseListItem>>(
    "/client/cases/history",
    params as Record<string, unknown>,
  );
}

export async function createCase(
  data: CreateCaseRequestApi,
): Promise<{ data: ApiCaseDetail; message: string | null }> {
  return apiClient.post<{ data: ApiCaseDetail; message: string | null }>(
    "/cases",
    data,
  );
}

export async function getLawyerCases(
  params?: PortalCasesParams,
): Promise<PaginatedResponse<ApiPortalCaseListItem>> {
  return apiClient.get<PaginatedResponse<ApiPortalCaseListItem>>(
    "/lawyer/cases",
    params as Record<string, unknown>,
  );
}

export async function getLawyerCaseHistory(
  params?: PortalCasesParams,
): Promise<PaginatedResponse<ApiPortalCaseListItem>> {
  return apiClient.get<PaginatedResponse<ApiPortalCaseListItem>>(
    "/lawyer/cases/history",
    params as Record<string, unknown>,
  );
}

export async function getCase(
  id: string | number,
): Promise<{ data: ApiCaseDetail; message: string }> {
  return apiClient.get<{ data: ApiCaseDetail; message: string }>(`/cases/${id}`);
}

export async function getCaseTimeline(
  id: string | number,
): Promise<{ data: ApiCaseTimelineItem[]; message: string }> {
  return apiClient.get<{ data: ApiCaseTimelineItem[]; message: string }>(`/timeline-status-case/${id}`);
}

export async function updateCase(
  id: string | number,
  data: UpdateCaseRequestApi,
): Promise<{ data: unknown; message: string }> {
  return apiClient.put<{ data: unknown; message: string }>(`/cases/${id}`, data);
}

export async function changeCaseStatus(
  id: string | number,
  data: ChangeCaseStatusRequestApi,
): Promise<{ data: unknown; message: string }> {
  return apiClient.post<{ data: unknown; message: string }>(`/cases/${id}/change-status`, data);
}

export async function assignCaseLawyer(
  id: string | number,
  data: AssignCaseLawyerRequestApi,
): Promise<{ data: unknown; message: string }> {
  return apiClient.post<{ data: unknown; message: string }>(`/cases/${id}/assign-lawyer`, data);
}

export async function getCasesStats(): Promise<{ data: ApiCasesStats; message: string }> {
  return apiClient.get<{ data: ApiCasesStats; message: string }>("/cases/stats");
}

export async function getCasesActivity(
  params?: CaseActivityParams,
): Promise<{ data: ApiCaseActivity[]; message: string }> {
  return apiClient.get<{ data: ApiCaseActivity[]; message: string }>(
    "/cases/activity",
    params as Record<string, unknown>,
  );
}

export async function getCaseLawyerHistory(
  id: string | number,
): Promise<{ data: ApiCaseLawyerHistory[]; message: string }> {
  return apiClient.get<{ data: ApiCaseLawyerHistory[]; message: string }>(`/cases/${id}/history_lawyers`);
}