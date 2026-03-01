import { apiClient } from "./client";
import type {
  PaginatedResponse,
  MutationResponse,
  ApiGuard,
  CreateGuardRequest,
  GuardsParams,
} from "./types";

export async function getGuards(
  params?: GuardsParams,
): Promise<PaginatedResponse<ApiGuard>> {
  return apiClient.get<PaginatedResponse<ApiGuard>>("/guards", params as Record<string, unknown>);
}

export async function createGuard(
  data: CreateGuardRequest,
): Promise<MutationResponse> {
  return apiClient.post<MutationResponse>("/guards", data);
}

export async function updateGuard(
  id: number,
  data: Partial<CreateGuardRequest>,
): Promise<MutationResponse> {
  return apiClient.put<MutationResponse>(`/guards/${id}`, data);
}

export async function deleteGuard(id: number): Promise<MutationResponse> {
  return apiClient.delete<MutationResponse>(`/guards/${id}`);
}
