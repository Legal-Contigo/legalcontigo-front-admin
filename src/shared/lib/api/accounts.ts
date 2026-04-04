import { apiClient } from "./client";
import type {
  PaginatedResponse,
  MutationResponse,
  ApiAccount,
  ApiAccountDetail,
  AccountsParams,
  CreateAccountRequest,
  UpdateAccountRequest,
} from "./types";

export async function getAccounts(
  params?: AccountsParams,
): Promise<PaginatedResponse<ApiAccount>> {
  return apiClient.get<PaginatedResponse<ApiAccount>>(
    "/accounts",
    params as Record<string, unknown>,
  );
}

export async function getAccount(
  id: string | number,
): Promise<{ data: ApiAccountDetail; message: string }> {
  return apiClient.get<{ data: ApiAccountDetail; message: string }>(`/accounts/${id}`);
}

export async function createAccount(
  data: CreateAccountRequest,
): Promise<MutationResponse> {
  return apiClient.post<MutationResponse>("/accounts", data);
}

export async function updateAccount(
  id: string | number,
  data: UpdateAccountRequest,
): Promise<MutationResponse> {
  return apiClient.put<MutationResponse>(`/accounts/${id}`, data);
}

export async function deleteAccount(id: string | number): Promise<MutationResponse> {
  return apiClient.delete<MutationResponse>(`/accounts/${id}`);
}
