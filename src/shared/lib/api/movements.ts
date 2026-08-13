import { apiClient } from "./client";
import type {
  PaginatedResponse,
  MutationResponse,
  ApiMovement,
  ApiMovementDetail,
  MovementsParams,
  CreateMovementPayloadApi,
} from "./types";

export async function getMovements(
  params?: MovementsParams,
): Promise<PaginatedResponse<ApiMovement>> {
  return apiClient.get<PaginatedResponse<ApiMovement>>(
    "/movements",
    params as Record<string, unknown>,
  );
}

export async function getMovement(
  id: string | number,
): Promise<{ data: ApiMovementDetail; message: string }> {
  return apiClient.get<{ data: ApiMovementDetail; message: string }>(`/movements/${id}`);
}

export async function createMovement(
  data: CreateMovementPayloadApi,
): Promise<MutationResponse> {
  return apiClient.post<MutationResponse>("/movements", data);
}

export async function updateMovement(
  id: string | number,
  data: Partial<CreateMovementPayloadApi>,
): Promise<MutationResponse> {
  return apiClient.put<MutationResponse>(`/movements/${id}`, data);
}

export async function deleteMovement(id: string | number): Promise<MutationResponse> {
  return apiClient.delete<MutationResponse>(`/movements/${id}`);
}
