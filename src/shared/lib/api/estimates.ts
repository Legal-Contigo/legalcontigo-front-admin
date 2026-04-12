import { apiClient } from "./client";
import type {
  PaginatedResponse,
  ApiEstimate,
  ApiEstimateDetail,
  CreateEstimateRequest,
  EstimatesParams,
} from "./types";

export async function getEstimates(params?: EstimatesParams) {
  return apiClient.get<PaginatedResponse<ApiEstimate>>("/estimates", params as Record<string, unknown>);
}

export async function getEstimate(id: string | number) {
  return apiClient.get<{ data: ApiEstimateDetail }>(`/estimates/${id}`);
}

export async function createEstimate(data: CreateEstimateRequest) {
  return apiClient.post("/estimates", data);
}

export async function updateEstimate(id: string | number, data: Partial<CreateEstimateRequest>) {
  return apiClient.put(`/estimates/${id}`, data);
}

export async function deleteEstimate(id: string | number) {
  return apiClient.delete(`/estimates/${id}`);
}

export async function acceptEstimate(id: string | number) {
  return apiClient.post(`/estimates/${id}/accept`);
}
