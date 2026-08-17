import type { PaginationParams } from "./common.types";

export interface ApiBank {
  id: number;
  name: string;
  code: string;
  is_active: boolean;
}

export interface ApiBankDetail extends ApiBank {
  accounts_count: number;
}

export interface CreateBankRequest {
  name: string;
  code: string;
  is_active?: boolean;
}

export interface UpdateBankRequest {
  name?: string;
  code?: string;
  is_active?: boolean;
}

export interface BanksParams extends PaginationParams {
  search?: string;
  is_active?: boolean;
}
