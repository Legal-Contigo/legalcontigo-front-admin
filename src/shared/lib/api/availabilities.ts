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

// ─── Mock: Estos endpoints NO existen todavía en el backend ───────────────────
// TODO: Reemplazar cuando el backend implemente PUT y DELETE

const MOCK_DELAY = 500;

export async function updateAvailability(
  id: string,
  data: Partial<CreateAvailabilityRequest>,
): Promise<MutationResponse> {
  console.warn(`[MOCK] updateAvailability(${id}) — Endpoint no disponible en backend`);
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  return { data: id, message: "Actualizado con éxito (mock)" };
}

export async function deleteAvailability(id: string): Promise<MutationResponse> {
  console.warn(`[MOCK] deleteAvailability(${id}) — Endpoint no disponible en backend`);
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  return { data: id, message: "Eliminado con éxito (mock)" };
}
