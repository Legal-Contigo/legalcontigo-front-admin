import { apiClient } from "./client";
import type {
  PaginatedResponse,
  MutationResponse,
  ApiLawyer,
  CreateLawyerRequest,
  PaginationParams,
} from "./types";

export async function getLawyers(
  params?: PaginationParams,
): Promise<PaginatedResponse<ApiLawyer>> {
  return apiClient.get<PaginatedResponse<ApiLawyer>>("/lawyers", params as Record<string, unknown>);
}

export async function createLawyer(
  data: CreateLawyerRequest,
): Promise<MutationResponse> {
  return apiClient.post<MutationResponse>("/lawyers", data);
}

// ─── Mock: Estos endpoints NO existen todavía en el backend ───────────────────
// TODO: Reemplazar cuando el backend implemente PUT /lawyers/{id} y DELETE /lawyers/{id}

const MOCK_DELAY = 500;

export async function updateLawyer(
  id: number,
  data: Partial<CreateLawyerRequest>,
): Promise<MutationResponse> {
  console.warn(`[MOCK] updateLawyer(${id}) — Endpoint no disponible en backend`);
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  return { data: String(id), message: "Actualizado con éxito (mock)" };
}

export async function deleteLawyer(id: number): Promise<MutationResponse> {
  console.warn(`[MOCK] deleteLawyer(${id}) — Endpoint no disponible en backend`);
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  return { data: String(id), message: "Eliminado con éxito (mock)" };
}
