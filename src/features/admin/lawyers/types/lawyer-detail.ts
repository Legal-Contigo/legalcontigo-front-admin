import type { ApiEstimate } from "@/shared/lib/api/types";

export interface LawyerEstimateSummary {
  totalEstimates: number;
  acceptedEstimates: number;
  pendingEstimates: number;
  totalAmount: number;
  latestEstimate: ApiEstimate | null;
}