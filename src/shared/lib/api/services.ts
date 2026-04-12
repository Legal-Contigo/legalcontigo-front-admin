import { apiClient } from "./client";
import type { PaginatedResponse, ApiService, ServicesParams } from "./types";

export async function getServices(params?: ServicesParams) {
  return apiClient.get<PaginatedResponse<ApiService>>("/services", params as Record<string, unknown>);
}

export async function getService(id: string | number) {
  return apiClient.get<{ data: ApiService }>(`/services/${id}`);
}
