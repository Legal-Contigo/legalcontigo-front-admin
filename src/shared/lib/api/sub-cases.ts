import { apiClient } from "./client";
import type {
  ApiSubCaseDetail,
  ApiSubCaseListItem,
  PaginatedResponse,
  SubCasesListParams,
} from "./types";

export async function getSubCases(
  params?: SubCasesListParams,
): Promise<PaginatedResponse<ApiSubCaseListItem>> {
  return apiClient.get<PaginatedResponse<ApiSubCaseListItem>>(
    "/sub_cases",
    params as Record<string, unknown>,
  );
}

export async function getSubCase(
  id: string | number,
): Promise<{ data: ApiSubCaseDetail; message: string }> {
  return apiClient.get<{ data: ApiSubCaseDetail; message: string }>(`/sub_cases/${id}`);
}