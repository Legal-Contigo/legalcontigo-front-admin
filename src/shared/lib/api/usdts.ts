import { apiClient } from "./client";
import type { ApiUsdtRateResponse } from "./types";

export async function getUsdtToday(): Promise<ApiUsdtRateResponse> {
  return apiClient.get<ApiUsdtRateResponse>("/usdts/today");
}
