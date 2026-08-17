import type { PaginationParams } from "./common.types";

export type InvoiceStatusLabel = "Pendiente" | "Pagada" | "Cancelada";

export interface ApiInvoice {
  id: number;
  number: string | null;
  nro_control: string | null;
  series: string | null;
  client: string | null;
  total: string | number;
  dollar: string | number;
  dollar_date: string | null;
  cancelled: boolean;
  printed: boolean;
  date: string;
  status: InvoiceStatusLabel;
}

export interface ApiInvoiceItem {
  description: string;
  quantity: number;
  exempt: number;
  total: number;
}

export interface ApiInvoicePayment {
  id: number | null;
  code: string | null;
  reference: string | null;
  account: string | null;
  nro_account: string | null;
  method_payment: string | null;
  amount: number;
  igtf: number;
}

export interface ApiInvoiceTax {
  id: number;
  name: string | null;
  percentage: number;
  amount: number;
}

export interface ApiInvoiceDetail {
  id: number;
  number: string | null;
  nro_control: string | null;
  series: string | null;
  client_name?: string | null;
  client: {
    id: number;
    name: string;
    second_name: string | null;
    last_name: string;
    second_last_name: string | null;
    identification: string;
  } | null;
  sub_total: number;
  exempt_amount: number;
  base_amount: number;
  total: number;
  total_to_pay: number;
  dollar: number;
  dollar_date: string;
  cancelled: boolean;
  printed: boolean;
  created_at: string;
  items: ApiInvoiceItem[];
  payments: ApiInvoicePayment[];
  taxes: ApiInvoiceTax[];
}

export interface CreateInvoiceItemPayload {
  service_id?: number;
  service_name?: string;
  quantity: number;
  amount: number;
  exempt?: number;
}

export interface CreateInvoicePaymentPayload {
  account_id?: number;
  payment_method_id?: number;
  payment_id?: number;
  reference?: string;
  amount: number;
  igtf?: number;
}

export interface AddInvoicePaymentRequest {
  payments: CreateInvoicePaymentPayload[];
}

export interface CreateInvoiceTaxPayload {
  tax_id: number;
  percentage?: number;
  base_amount: number;
  amount: number;
}

export interface CreateInvoiceRequest {
  client_id: number;
  sub_total: number;
  exempt_amount: number;
  base_amount: number;
  total: number;
  total_to_pay: number;
  dollar: number;
  dollar_date: string;
  items: CreateInvoiceItemPayload[];
  taxes?: CreateInvoiceTaxPayload[];
}

export interface UpdateInvoiceRequest {
  number?: string;
  nro_control?: string;
  series?: string;
  client_id?: number;
  sub_total?: number;
  exempt_amount?: number;
  base_amount?: number;
  total?: number;
  total_to_pay?: number;
  cancelled?: boolean;
  printed?: boolean;
}

export interface InvoicesParams extends PaginationParams {
  search?: string;
  client_id?: number;
  cancelled?: boolean;
}

export interface CalculateInvoiceItem {
  total: number;
  exempt?: number;
}

export interface CalculateInvoicePayload {
  dollar: number;
  items: CalculateInvoiceItem[];
  taxes?: { tax_id: number; percentage?: number; base_amount?: number; amount?: number }[];
  payments?: CreateInvoicePaymentPayload[];
}

export type CalculateInvoiceRequest = CalculateInvoicePayload;

export interface CalculatedInvoiceItem {
  base_amount: number;
  exempt_amount: number;
  total: number;
}

export interface CalculatedInvoiceTaxItem {
  tax_id: number;
  name: string;
  percentage?: number;
  calculation?: string;
  amount: number;
}

export interface CalculatedInvoiceResponse {
  data: {
    items: CalculatedInvoiceItem[];
    sub_total: number;
    base_amount: number;
    exempt_amount: number;
    taxes: CalculatedInvoiceTaxItem[];
    payments?: { igtf?: number; amount?: number; [key: string]: unknown }[];
    total_igtf: number;
    total: number;
    total_to_pay: number;
  };
  message: string;
}

export type CalculateInvoiceResponse = CalculatedInvoiceResponse;
