import { parseISO } from "date-fns";
import { z } from "zod";

export const invoiceItemSchema = z.object({
  service_id: z.number({ message: "Servicio requerido" }),
  quantity: z.number().min(0.01, "Requerido"),
  exempt: z.number().min(0, "Mínimo 0"),
  total: z.number().min(0, "Requerido"),
});

export const invoiceTaxSchema = z.object({
  tax_id: z.number(),
  enabled: z.boolean(),
  percentage: z.number().optional(),
});

export const invoicePaymentSchema = z.object({
  payment_id: z.number().optional(),
  account_id: z.number().optional(),
  payment_method_id: z.number().optional(),
  amount: z.number().min(0, "Requerido"),
  reference: z.string().optional(),
});

export const invoiceFormSchema = z.object({
  client_id: z.number({ message: "Cliente requerido" }),
  dollar: z.number().min(0.01, "Tasa requerida"),
  dollar_date: z.string().min(1, "Fecha requerida"),
  items: z.array(invoiceItemSchema).min(1, "Al menos un item"),
  taxes: z.array(invoiceTaxSchema),
  payments: z.array(invoicePaymentSchema).min(1, "Al menos un pago"),
});

export type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;

export const KNOWN_TAXES = [
  { tax_id: 1, name: "IVA 16%", percentage: 16, calculation: "ADD" as const },
  { tax_id: 2, name: "ISLR 2%", percentage: 2, calculation: "LESS" as const },
  { tax_id: 3, name: "Municipal 3%", percentage: 3, calculation: "ADD" as const },
];

export interface ClientOption {
  id: string | number;
  name: string;
}

export interface AccountOption {
  id: number;
  name: string;
  nro_account: string | null;
}

export interface PaymentMethodOption {
  id: number;
  name: string;
  has_igtf?: boolean;
}

export function parseInvoiceFormDate(value?: string | null) {
  if (!value) {
    return undefined;
  }

  const parsedDate = parseISO(value);
  return Number.isNaN(parsedDate.getTime()) ? undefined : parsedDate;
}

export function formatInvoiceCurrency(value: number) {
  return new Intl.NumberFormat("es-VE", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}