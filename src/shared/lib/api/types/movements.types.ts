import type { PaginationParams } from "./common.types";
import type { ApiAccount } from "./accounts.types";

export type ApiMovementType =
  | "adjustment"
  | "transfer"
  | "conversion"
  | "fee"
  | "platform_reception"
  | "income_payment";

export interface ApiMovementDetailLine {
  id: number;
  movement_id: number;
  account_id: number;
  account?: ApiAccount | null;
  type: "IN" | "OUT";
  amount: number | string;
  currency_amount?: number | string | null;
  exchange_rate?: number | string | null;
  fee_amount?: number | string | null;
  tax_amount?: number | string | null;
}

export interface ApiMovement {
  id: number;
  type: ApiMovementType;
  effective_at: string;
  reference?: string | null;
  description?: string | null;
  fee_amount?: number | string | null;
  amount?: number | string | null;
  account_name?: string | null;
  currency?: string | null;
  currency_code?: string | null;
  symbol?: string | null;
  source_account?: string | null;
  destination_account?: string | null;
  tax_amount?: number | string | null;
  fee_type?: string | null;
  notes?: string | null;
  movable_type?: string | null;
  movable_id?: number | null;
  movable?: Record<string, unknown> | null;
  created_at?: string;
  updated_at?: string;
  details?: ApiMovementDetailLine[];
}

export interface ApiMovementDetail extends ApiMovement {
  details: ApiMovementDetailLine[];
}

export interface CreateMovementPayloadApi {
  type: ApiMovementType;
  effective_at: string;
  description?: string | null;
  reference?: string | null;
  notes?: string | null;
  fee_amount?: number;
  tax_amount?: number;
  fee_type?: string | null;
  account_id?: number;
  direction?: "IN" | "OUT";
  amount?: number;
  origin_account_id?: number;
  destination_account_id?: number;
  operation_amount?: number;
  credited_amount?: number;
  exchange_rate?: number;
  origin_platform?: string;
  received_amount?: number;
  expected_amount?: number;
  currency_amount?: number;
  operation_currency_amount?: number;
  credited_currency_amount?: number;
  received_currency_amount?: number;
}

export interface MovementsParams extends PaginationParams {
  search?: string;
  type?: ApiMovementType | string;
  effective_at?: string;
  start_date?: string;
  end_date?: string;
}

export interface ApiUsdtRate {
  id: number;
  value: number;
  last_modified: string;
}

export interface ApiUsdtRateResponse {
  data: ApiUsdtRate;
  message?: string;
}
