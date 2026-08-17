import type { PaginationParams } from "./common.types";

export type PaymentStatus = 1 | 2 | 3;

export interface ApiPayment {
  id: number;
  code: string;
  status: PaymentStatus;
  reference: string | null;
  amount: string | number;
  account: string | null;
  bank: string | null;
  payment_method: string | null;
  date_payment: string | null;
  dollar: string | number;
  dollar_date: string | null;
  description: string | null;
}

export interface ApiPaymentDetail {
  id: number;
  code: string;
  status?: PaymentStatus | null;
  reference: string | null;
  amount: string | number;
  account: { id: number; name: string; nro_account: string | null } | null;
  bank: { id: number; name: string; code: string } | null;
  payment_method: { id: number; name: string } | null;
  date_payment: string | null;
  dollar: string | number | null;
  dollar_date: string | null;
  description: string | null;
  voucher?: string | null;
}

export interface CreatePaymentRequest {
  reference?: string | null;
  amount: number;
  account_id?: number | null;
  payment_method_id?: number | null;
  date_payment?: string;
  dollar: number;
  dollar_date: string;
  description?: string | null;
  voucher?: File | null;
}

export interface UpdatePaymentRequest {
  reference?: string;
  amount?: number;
  account_id?: number;
  payment_method_id?: number;
  date_payment?: string;
  dollar?: number;
  dollar_date?: string;
  description?: string | null;
  voucher?: File | null;
}

export interface PaymentsParams extends PaginationParams {
  search?: string;
  status?: PaymentStatus;
  payment_method_id?: number;
  account_id?: number;
  bank_id?: number;
}

// ─── Payment Methods ──────────────────────────────────────────────────────────
export interface ApiPaymentMethod {
  id: number;
  name: string;
  is_active: boolean;
  description?: string | null;
}

export interface CreatePaymentMethodRequest {
  name: string;
  is_active?: boolean;
  description?: string | null;
}

export interface UpdatePaymentMethodRequest {
  name?: string;
  is_active?: boolean;
  description?: string | null;
}

export interface PaymentMethodsParams extends PaginationParams {
  search?: string;
  is_active?: boolean;
}

export type ValidatePaymentStatus = 2 | 3;

export interface ValidatePaymentRequest {
  status: ValidatePaymentStatus;
}
