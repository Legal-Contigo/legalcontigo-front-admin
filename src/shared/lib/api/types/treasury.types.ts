export interface ApiCurrencyTotal {
  currency: string;
  total_balance: number;
  accounts_count: number;
}

export interface ApiTreasuryTotals {
  usdt?: ApiCurrencyTotal;
  usd?: ApiCurrencyTotal;
  ves?: ApiCurrencyTotal;
  [key: string]: ApiCurrencyTotal | undefined;
}

export interface ApiAccountStatsDetail {
  id: number;
  name: string;
  type: string;
  bank_name: string | null;
  currency: string;
  status: string;
  is_reconciled: boolean;
  balance: number;
}

export interface ApiTreasuryStatsData {
  totals: ApiTreasuryTotals;
  accounts_registered_count: number;
  accounts: ApiAccountStatsDetail[];
}

export interface ApiTreasuryStatsResponse {
  data: ApiTreasuryStatsData;
  message: string;
}
