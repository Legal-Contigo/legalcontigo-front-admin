import { apiClient } from "./client";
import type { CodePhoneResponse } from "./types";

export async function getCodePhones(): Promise<CodePhoneResponse> {
  return apiClient.get<CodePhoneResponse>("/code_phone");
}
