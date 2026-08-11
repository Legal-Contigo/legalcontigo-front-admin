export type TreasuryCurrency = "USD" | "USDT" | "VES";

export type TreasuryAccountType = "WALLET" | "BANK" | "EXCHANGE" | "CAJA";

export type TreasuryMovementType = "abono" | "conversion" | "transferencia" | "gasto";

export interface TreasuryAccount {
  id: string;
  name: string;
  typeLabel: string; // Ej: "WALLET · INTERNACIONAL"
  currency: TreasuryCurrency;
  balance: number;
  status: "active" | "inactive";
  reconciledStatus: "reconciled" | "unreconciled";
}

export interface TreasuryMovement {
  id: string;
  type: TreasuryMovementType;
  effectiveDate: string; // ISO / String legible ej: "28/07/2026 06:02 p. m."
  sourceAccountId?: string;
  sourceAccountName?: string;
  destinationAccountId?: string;
  destinationAccountName?: string;
  operationAmount: number;
  operationCurrency: TreasuryCurrency;
  creditedAmount?: number; // Para conversiones / transferencias
  creditedCurrency?: TreasuryCurrency;
  implicitRate?: number; // Calculado autom. (creditedAmount / operationAmount)
  referenceRate?: number;
  fee?: number;
  tax?: number;
  feeChargingMethod?: "sin_cargos" | "adicionales" | "descontados";
  concept?: string;
  reference?: string;
}

export interface CreateMovementPayload {
  type: TreasuryMovementType;
  effectiveDate: string;
  sourceAccountId?: string;
  destinationAccountId?: string;
  operationAmount: number;
  creditedAmount?: number;
  referenceRate?: number;
  fee?: number;
  tax?: number;
  concept?: string;
  reference?: string;
}

export interface CurrencyTotalSummary {
  currency: TreasuryCurrency;
  symbol: string;
  totalBalance: number;
  accountsCount: number;
}
