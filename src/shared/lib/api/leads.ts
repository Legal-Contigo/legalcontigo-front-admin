import { authApiFetch } from "./auth";
import { apiClient } from "./client";
import type {
  ApiLead,
  CreateLeadRequest,
  LeadsParams,
  MutationResponse,
  PaginatedResponse,
} from "./types";

export async function getLeads(
  params?: LeadsParams,
): Promise<PaginatedResponse<ApiLead>> {
  return apiClient.get<PaginatedResponse<ApiLead>>(
    "/leads",
    params as Record<string, unknown>,
  );
}

export async function createLead(
  data: CreateLeadRequest,
): Promise<MutationResponse> {
  return authApiFetch<MutationResponse>("/leads", {
    method: "POST",
    body: JSON.stringify(data),
  });
}
