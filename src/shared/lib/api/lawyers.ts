import { apiClient } from "./client";
import type {
  PaginatedResponse,
  MutationResponse,
  ApiLawyer,
  ApiLawyerCaseHistory,
  ApiLawyerDetail,
  CreateLawyerRequest,
  PaginationParams,
} from "./types";

export async function getLawyers(
  params?: PaginationParams,
): Promise<PaginatedResponse<ApiLawyer>> {
  return apiClient.get<PaginatedResponse<ApiLawyer>>("/lawyers", params as Record<string, unknown>);
}

export async function createLawyer(
  data: CreateLawyerRequest,
): Promise<MutationResponse> {
  return apiClient.post<MutationResponse>("/lawyers", data);
}

export async function getLawyer(
  id: string | number,
): Promise<{ data: ApiLawyerDetail; message: string }> {
  return apiClient.get<{ data: ApiLawyerDetail; message: string }>(`/lawyers/${id}`);
}

export async function getLawyerCaseHistory(
  id: string | number,
): Promise<{ data: ApiLawyerCaseHistory[]; message: string }> {
  return apiClient.get<{ data: ApiLawyerCaseHistory[]; message: string }>(`/lawyers/${id}/cases`);
}

// NOTA: PUT /lawyers/{id} devuelve 403 (falta permiso/rol en backend).
// updateLawyer usa el endpoint real pero puede fallar con 403 hasta que el backend lo autorice.
export async function updateLawyer(
  id: number,
  data: Partial<CreateLawyerRequest>,
): Promise<MutationResponse> {
  return apiClient.put<MutationResponse>(`/lawyers/${id}`, data);
}

export async function deleteLawyer(id: number): Promise<MutationResponse> {
  return apiClient.delete<MutationResponse>(`/lawyers/${id}`);
}
