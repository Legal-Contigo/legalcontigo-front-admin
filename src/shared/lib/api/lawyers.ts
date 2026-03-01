import { apiClient } from "./client";
import type {
  PaginatedResponse,
  MutationResponse,
  ApiLawyer,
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
