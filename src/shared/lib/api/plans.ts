import { apiClient } from "./client";
import type {
  PaginatedResponse,
  MutationResponse,
  ApiPlan,
  CreatePlanRequest,
  UpdatePlanRequest,
  PaginationParams,
} from "./types";

export async function getPlans(
  params?: PaginationParams,
): Promise<PaginatedResponse<ApiPlan>> {
  return apiClient.get<PaginatedResponse<ApiPlan>>("/plans", params as Record<string, unknown>);
}

export async function getPlan(id: string): Promise<{ data: ApiPlan; message: string }> {
  return apiClient.get<{ data: ApiPlan; message: string }>(`/plans/${id}`);
}

export async function createPlan(
  data: CreatePlanRequest,
): Promise<MutationResponse> {
  return apiClient.post<MutationResponse>("/plans", data);
}

export async function updatePlan(
  id: string,
  data: UpdatePlanRequest,
): Promise<MutationResponse> {
  return apiClient.patch<MutationResponse>(`/plans/${id}`, data);
}

export async function deletePlan(id: string): Promise<MutationResponse> {
  return apiClient.delete<MutationResponse>(`/plans/${id}`);
}
