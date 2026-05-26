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
  const response = await apiClient.get<PaginatedResponse<any>>("/guards", params as Record<string, unknown>);
  
  if (response && response.data) {
    response.data = response.data.map((g: any) => ({
      ...g,
      lawyer_id: g.lawyer?.id,
      lawyer_name: g.lawyer?.name,
    }));
  }
  
  return response as PaginatedResponse<ApiGuard>;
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
