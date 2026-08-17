import type { PaginationParams } from "./common.types";

export type AccountType = "caja" | "banco" | string;

export interface ApiAccount {
  id: number;
  name: string;
  type: AccountType;
  nro_account: string | null;
  bank_id: number | null;
  bank: string | null;
  description: string | null;
  currency_id?: number | null;
  currency_code?: string | null;
  symbol?: string | null;
  parent_id?: number | null;
  status?: string | null;
  is_reconciled?: boolean | null;
  currency?: string | null;
  balance?: number | string | null;
}

export interface ApiAccountDetail {
  id: number;
  name: string;
  type: AccountType;
  nro_account: string | null;
  bank_id: number | null;
  bank_name: string | null;
  description: string | null;
  currency_id?: number | null;
  currency_code?: string | null;
  symbol?: string | null;
  parent_id?: number | null;
  status?: string | null;
  is_reconciled?: boolean | null;
  currency?: string | null;
  balance?: number | string | null;
}

export interface CreateAccountRequest {
  name: string;
  type: AccountType;
  nro_account?: string | null;
  bank_id?: number | null;
  currency_id?: number | null;
  status?: string | null;
  is_reconciled?: boolean | null;
  description?: string | null;
}

export interface UpdateAccountRequest {
  name?: string;
  type?: AccountType;
  nro_account?: string | null;
  bank_id?: number | null;
  currency_id?: number | null;
  status?: string | null;
  is_reconciled?: boolean | null;
  description?: string | null;
}

export interface AccountsParams extends PaginationParams {
  search?: string;
  type?: AccountType;
  bank_id?: number;
}

export function getAccountCurrencyCode(
  account?: Partial<ApiAccount> | Partial<ApiAccountDetail> | null,
): string {
  if (!account) return "VES";
  if (account.currency_code && typeof account.currency_code === "string" && account.currency_code.trim()) {
    return account.currency_code.trim().toUpperCase();
  }
  if (account.symbol && typeof account.symbol === "string" && account.symbol.trim()) {
    const sym = account.symbol.trim();
    if (sym === "$") return "USD";
    if (sym === "Bs." || sym === "Bs") return "VES";
    return sym.toUpperCase();
  }
  if (typeof account.currency === "string" && account.currency.trim()) {
    return account.currency.trim().toUpperCase();
  }
  if (account.currency_id === 3) return "USDT";
  if (account.currency_id === 2) return "USD";
  return "VES";
}
