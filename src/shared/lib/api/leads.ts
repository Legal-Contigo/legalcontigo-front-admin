import { authApiFetch } from "./auth";
import type { CreateLeadRequest, MutationResponse } from "./types";

export async function createLead(
  data: CreateLeadRequest,
): Promise<MutationResponse> {
  return authApiFetch<MutationResponse>("/leads", {
    method: "POST",
    body: JSON.stringify(data),
  });
}
