import { apiClient } from "./client";
import type {
  PaginatedResponse,
  ApiInvoice,
  ApiInvoiceDetail,
  AddInvoicePaymentRequest,
  CreateInvoiceRequest,
  UpdateInvoiceRequest,
  InvoicesParams,
  CalculateInvoiceRequest,
  CalculateInvoiceResponse,
  PaginationParams,
} from "./types";

export async function getInvoices(params?: InvoicesParams) {
  return apiClient.get<PaginatedResponse<ApiInvoice>>("/invoices", params as Record<string, unknown>);
}

export async function getClientInvoices(params?: PaginationParams) {
  return apiClient.get<PaginatedResponse<ApiInvoice>>("/client/invoices", params as Record<string, unknown>);
}

export async function getInvoice(id: string | number) {
  return apiClient.get<{ data: ApiInvoiceDetail }>(`/invoices/${id}`);
}

export async function createInvoice(data: CreateInvoiceRequest) {
  return apiClient.post("/invoices", data);
}

export async function addInvoicePayment(
  id: string | number,
  data: AddInvoicePaymentRequest,
) {
  return apiClient.post<{ data: ApiInvoiceDetail; message: string }>(
    `/invoices/${id}/payment`,
    data,
  );
}

export async function updateInvoice(id: string | number, data: UpdateInvoiceRequest) {
  return apiClient.put(`/invoices/${id}`, data);
}

export async function deleteInvoice(id: string | number) {
  return apiClient.delete(`/invoices/${id}`);
}

export async function calculateInvoice(data: CalculateInvoiceRequest) {
  return apiClient.post<CalculateInvoiceResponse>("/invoices/calculate", data);
}
