export type TreasuryCurrency = "USD" | "USDT" | "VES" | "EUR" | string;

export type TreasuryAccountType = "WALLET" | "BANK" | "EXCHANGE" | "CAJA" | string;

export type TreasuryMovementType = "abono" | "conversion" | "transferencia" | "gasto" | "ajuste";

export interface TreasuryAccount {
  id: string | number;
  name: string;
  typeLabel: string;
  type?: string;
  bankName?: string | null;
  currency: TreasuryCurrency;
  balance: number;
  status: "active" | "inactive" | "Activa" | string;
  reconciledStatus?: "reconciled" | "unreconciled";
  isReconciled?: boolean;
}

export interface TreasuryMovement {
  id: string | number;
  type: TreasuryMovementType | string;
  backendType?: string;
  effectiveDate: string;
  sourceAccountId?: string | number | null;
  sourceAccountName?: string | null;
  destinationAccountId?: string | number | null;
  destinationAccountName?: string | null;
  accountName?: string | null;
  operationAmount: number;
  operationCurrency: TreasuryCurrency;
  creditedAmount?: number | null;
  creditedCurrency?: TreasuryCurrency | null;
  implicitRate?: number | null;
  referenceRate?: number | null;
  fee?: number | null;
  tax?: number | null;
  feeChargingMethod?: "sin_cargos" | "adicionales" | "descontados" | string | null;
  originPlatform?: string | null;
  concept?: string | null;
  reference?: string | null;
  movableType?: string | null;
  movableId?: number | null;
  movable?: Record<string, unknown> | null;
  createdAt?: string | null;
}

export interface CreateMovementPayload {
  type: TreasuryMovementType;
  effectiveDate: string;
  sourceAccountId?: string | number;
  destinationAccountId?: string | number;
  operationAmount: number;
  creditedAmount?: number;
  exchangeRate?: number;
  referenceRate?: number;
  fee?: number;
  tax?: number;
  originPlatform?: string;
  concept?: string;
  reference?: string;
}

export interface CurrencyTotalSummary {
  currency: TreasuryCurrency;
  symbol: string;
  totalBalance: number;
  accountsCount: number;
}

