import { apiClient } from "./client";
import type {
  PaginatedResponse,
  MutationResponse,
  ApiSubject,
  SubjectsParams,
  CreateSubjectRequest,
  UpdateSubjectRequest,
} from "./types";

export async function getSubjects(
  params?: SubjectsParams,
): Promise<PaginatedResponse<ApiSubject>> {
  return apiClient.get<PaginatedResponse<ApiSubject>>(
    "/subjects",
    params as Record<string, unknown>,
  );
}

export async function getSubject(
  id: string,
): Promise<{ data: ApiSubject; message: string }> {
  return apiClient.get<{ data: ApiSubject; message: string }>(`/subjects/${id}`);
}

export async function createSubject(
  data: CreateSubjectRequest,
): Promise<MutationResponse> {
  return apiClient.post<MutationResponse>("/subjects", data);
}

export async function updateSubject(
  id: string,
  data: UpdateSubjectRequest,
): Promise<MutationResponse> {
  return apiClient.put<MutationResponse>(`/subjects/${id}`, data);
}

export async function deleteSubject(id: string): Promise<MutationResponse> {
  return apiClient.delete<MutationResponse>(`/subjects/${id}`);
}
