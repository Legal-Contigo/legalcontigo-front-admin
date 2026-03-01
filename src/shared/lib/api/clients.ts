import { apiClient } from "./client";
import type {
  PaginatedResponse,
  MutationResponse,
  ApiClient,
  CreateClientRequest,
  UpdateClientRequest,
  ClientsParams,
} from "./types";

export async function getClients(
  params?: ClientsParams,
): Promise<PaginatedResponse<ApiClient>> {
  return apiClient.get<PaginatedResponse<ApiClient>>("/clients", params as Record<string, unknown>);
}

export async function createClient(
  data: CreateClientRequest,
): Promise<MutationResponse> {
  return apiClient.post<MutationResponse>("/clients", data);
}

export async function updateClient(
  id: string,
  data: UpdateClientRequest,
): Promise<MutationResponse> {
  return apiClient.put<MutationResponse>(`/clients/${id}`, data);
}
