import { apiClient } from "./client";
import type {
  ApiCaseActivity,
  ApiCasesStats,
  CaseActivityParams,
} from "./types";

export async function getCasesStats(): Promise<{ data: ApiCasesStats; message: string }> {
  return apiClient.get<{ data: ApiCasesStats; message: string }>("/cases/stats");
}

export async function getCasesActivity(
  params?: CaseActivityParams,
): Promise<{ data: ApiCaseActivity[]; message: string }> {
  return apiClient.get<{ data: ApiCaseActivity[]; message: string }>(
    "/cases/activity",
    params as Record<string, unknown>,
  );
}