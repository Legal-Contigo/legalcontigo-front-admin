import { apiClient } from "./client";
import type {
  PaginatedResponse,
  MutationResponse,
  ApiGuard,
  CreateGuardRequest,
  GuardsParams,
} from "./types";

export async function getGuards(
  params?: GuardsParams,
): Promise<PaginatedResponse<ApiGuard>> {
  return apiClient.get<PaginatedResponse<ApiGuard>>("/guards", params as Record<string, unknown>);
}

export async function createGuard(
  data: CreateGuardRequest,
): Promise<MutationResponse> {
  return apiClient.post<MutationResponse>("/guards", data);
}

// ─── Mock: Estos endpoints NO existen todavía en el backend ───────────────────
// TODO: Reemplazar cuando el backend implemente PUT /guards/{id} y DELETE /guards/{id}

const MOCK_DELAY = 500;

export async function updateGuard(
  id: number,
  data: Partial<CreateGuardRequest>,
): Promise<MutationResponse> {
  console.warn(`[MOCK] updateGuard(${id}) — Endpoint no disponible en backend`);
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  return { data: String(id), message: "Actualizado con éxito (mock)" };
}

export async function deleteGuard(id: number): Promise<MutationResponse> {
  console.warn(`[MOCK] deleteGuard(${id}) — Endpoint no disponible en backend`);
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  return { data: String(id), message: "Eliminado con éxito (mock)" };
}
