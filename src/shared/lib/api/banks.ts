import { apiClient } from "./client";
import type {
  PaginatedResponse,
  MutationResponse,
  ApiBank,
  ApiBankDetail,
  BanksParams,
  CreateBankRequest,
  UpdateBankRequest,
} from "./types";

export async function getBanks(
  params?: BanksParams,
): Promise<PaginatedResponse<ApiBank>> {
  return apiClient.get<PaginatedResponse<ApiBank>>(
    "/banks",
    params as Record<string, unknown>,
  );
}

export async function getBank(
  id: string | number,
): Promise<{ data: ApiBankDetail; message: string }> {
  return apiClient.get<{ data: ApiBankDetail; message: string }>(`/banks/${id}`);
}

export async function createBank(
  data: CreateBankRequest,
): Promise<MutationResponse> {
  return apiClient.post<MutationResponse>("/banks", data);
}

export async function updateBank(
  id: string | number,
  data: UpdateBankRequest,
): Promise<MutationResponse> {
  return apiClient.put<MutationResponse>(`/banks/${id}`, data);
}

export async function deleteBank(id: string | number): Promise<MutationResponse> {
  return apiClient.delete<MutationResponse>(`/banks/${id}`);
}
