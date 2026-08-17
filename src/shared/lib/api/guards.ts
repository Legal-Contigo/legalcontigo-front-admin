import { apiClient } from "./client";
import type {
  PaginatedResponse,
  MutationResponse,
  ApiGuard,
  CreateGuardRequest,
  GuardsParams,
} from "./types";

interface RawApiGuardItem {
  id: number;
  lawyer_id?: number;
  since: string;
  until: string;
  lawyer?: { id: number; name?: string } | null;
  [key: string]: unknown;
}

export async function getGuards(
  params?: GuardsParams,
): Promise<PaginatedResponse<ApiGuard>> {
  const response = await apiClient.get<PaginatedResponse<RawApiGuardItem>>(
    "/guards",
    params as Record<string, unknown>,
  );

  if (response && response.data) {
    const mapped = response.data.map((g) => ({
      ...g,
      lawyer_id: g.lawyer?.id ?? g.lawyer_id ?? 0,
      lawyer_name: g.lawyer?.name,
    }));
    return {
      ...response,
      data: mapped,
    };
  }

  return response as unknown as PaginatedResponse<ApiGuard>;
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
