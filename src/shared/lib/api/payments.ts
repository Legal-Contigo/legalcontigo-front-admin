import { apiClient } from "./client";
import type {
  PaginatedResponse,
  MutationResponse,
  ApiPayment,
  PaymentsParams,
  CreatePaymentRequest,
  UpdatePaymentRequest,
} from "./types";

export async function getPayments(
  params?: PaymentsParams,
): Promise<PaginatedResponse<ApiPayment>> {
  return apiClient.get<PaginatedResponse<ApiPayment>>(
    "/payments",
    params as Record<string, unknown>,
  );
}

export async function getPayment(
  id: string | number,
): Promise<{ data: ApiPayment; message: string }> {
  return apiClient.get<{ data: ApiPayment; message: string }>(`/payments/${id}`);
}

export async function createPayment(
  data: CreatePaymentRequest,
): Promise<MutationResponse> {
  return apiClient.post<MutationResponse>("/payments", data);
}

export async function updatePayment(
  id: string | number,
  data: UpdatePaymentRequest,
): Promise<MutationResponse> {
  return apiClient.put<MutationResponse>(`/payments/${id}`, data);
}

export async function deletePayment(id: string | number): Promise<MutationResponse> {
  return apiClient.delete<MutationResponse>(`/payments/${id}`);
}
