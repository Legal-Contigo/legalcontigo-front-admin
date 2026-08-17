import type { PaginationParams } from "./common.types";

export type EstimateStatus = 1 | 2 | 3;

export interface ApiEstimateLawyer {
  id: number;
  name: string | null;
  first_names?: string | null;
  last_names?: string | null;
  second_name?: string | null;
  last_name?: string | null;
  second_last_name?: string | null;
  code_inpre: string | null;
}

export interface ApiEstimate {
  id: number;
  code: string;
  lawyer: string | ApiEstimateLawyer | null;
  client: string | null;
  amount: string | number;
  dollar: string | number;
  dollar_date: string | null;
  status: EstimateStatus;
  subject: string;
  come_from_case: string | null;
  belong_to_case: string | null;
  date: string;
  description?: string | null;
  created_at?: string;
}

export interface ApiEstimateItem {
  id: number;
  service_id: number;
  service_name: string;
  quantity: number;
  amount: number;
  description: string | null;
}

export interface ApiEstimateDetail {
  id: number;
  code: string;
  lawyer: ApiEstimateLawyer | null;
  currency: number;
  currency_date: string | null;
  description: string | null;
  status: EstimateStatus;
  subject: string;
  come_from_case: { id: number; code: string } | null;
  belong_to_case: { id: number; code: string } | null;
  amount: number;
  amount_usd: number;
  items: ApiEstimateItem[];
  created_at: string;
}

export interface CreateEstimateItemPayload {
  service_id?: number | null;
  service_name?: string;
  quantity: number;
  amount: number;
  description?: string | null;
}

export interface CreateEstimateRequest {
  lawyer_id: number;
  client_id?: number | null;
  subject_id: number;
  currency: number;
  currency_date: string;
  come_from_case: number;
  description?: string | null;
  items: CreateEstimateItemPayload[];
}

export interface EstimatesParams extends PaginationParams {
  search?: string;
  lawyer_id?: number;
  status?: EstimateStatus;
}
