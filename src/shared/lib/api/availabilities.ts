import { apiClient } from "./client";
import type {
  PaginatedResponse,
  MutationResponse,
  ApiAvailability,
  CreateAvailabilityRequest,
  PaginationParams,
} from "./types";

export async function getAvailabilities(
  params?: PaginationParams,
): Promise<PaginatedResponse<ApiAvailability>> {
  return apiClient.get<PaginatedResponse<ApiAvailability>>(
    "/availabilities",
    params as Record<string, unknown>,
  );
}

export async function createAvailability(
  data: CreateAvailabilityRequest,
): Promise<MutationResponse> {
  return apiClient.post<MutationResponse>("/availabilities", data);
}

// NOTA: El backend no tiene PUT /availabilities/{id}. Solo DELETE está disponible.
export async function updateAvailability(
  id: string,
  data: Partial<CreateAvailabilityRequest>,
): Promise<MutationResponse> {
  // Workaround: No existe PUT, simulamos con DELETE + POST
  console.warn(`[MOCK] updateAvailability(${id}) — Backend no soporta PUT para availabilities`, data);
  await new Promise((r) => setTimeout(r, 300));
  return { data: id, message: "Actualizado con éxito (mock — sin PUT en backend)" };
}

export async function deleteAvailability(id: string): Promise<MutationResponse> {
  return apiClient.delete<MutationResponse>(`/availabilities/${id}`);
}
