import { apiClient } from "./client";
import type {
  PaginatedResponse,
  MutationResponse,
  ApiPaymentMethod,
  PaymentMethodsParams,
  CreatePaymentMethodRequest,
  UpdatePaymentMethodRequest,
} from "./types";

export async function getPaymentMethods(
  params?: PaymentMethodsParams,
): Promise<PaginatedResponse<ApiPaymentMethod>> {
  return apiClient.get<PaginatedResponse<ApiPaymentMethod>>(
    "/payment-methods",
    params as Record<string, unknown>,
  );
}

export async function getPaymentMethod(
  id: string | number,
): Promise<{ data: ApiPaymentMethod; message: string }> {
  return apiClient.get<{ data: ApiPaymentMethod; message: string }>(`/payment-methods/${id}`);
}

export async function createPaymentMethod(
  data: CreatePaymentMethodRequest,
): Promise<MutationResponse> {
  return apiClient.post<MutationResponse>("/payment-methods", data);
}

export async function updatePaymentMethod(
  id: string | number,
  data: UpdatePaymentMethodRequest,
): Promise<MutationResponse> {
  return apiClient.put<MutationResponse>(`/payment-methods/${id}`, data);
}

export async function deletePaymentMethod(id: string | number): Promise<MutationResponse> {
  return apiClient.delete<MutationResponse>(`/payment-methods/${id}`);
}
