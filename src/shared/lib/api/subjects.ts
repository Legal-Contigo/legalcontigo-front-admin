import { apiClient } from "./client";
import type { PaginatedResponse, ApiSubject, SubjectsParams } from "./types";

export async function getSubjects(
  params?: SubjectsParams,
): Promise<PaginatedResponse<ApiSubject>> {
  return apiClient.get<PaginatedResponse<ApiSubject>>(
    "/subjects",
    params as Record<string, unknown>,
  );
}
