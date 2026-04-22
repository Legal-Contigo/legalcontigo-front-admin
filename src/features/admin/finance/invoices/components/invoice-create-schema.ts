import { parseISO } from "date-fns";
import { z } from "zod";
import type { CalculateInvoiceResponse, CreateInvoiceRequest } from "@/shared/lib/api/types";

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
  source: z.enum(["manual", "existing"]),
  payment_id: z.number().optional(),
  account_id: z.number().optional(),
  payment_method_id: z.number().optional(),
  amount: z.number().min(0, "Requerido"),
  reference: z.string().optional(),
}).superRefine((value, ctx) => {
  if (value.source === "existing" && !value.payment_id) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["payment_id"],
      message: "Seleccione un pago existente",
    });
  }

  if (value.source === "manual" && !value.account_id) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["account_id"],
      message: "Cuenta requerida",
    });
  }

  if (value.source === "manual" && !value.payment_method_id) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["payment_method_id"],
      message: "Método requerido",
    });
  }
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
export type InvoicePaymentFormValue = InvoiceFormValues["payments"][number];
export type InvoicePaymentSource = InvoicePaymentFormValue["source"];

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

export interface ExistingPaymentOption {
  id: number;
  reference: string | null;
  date_payment: string | null;
  amount: number;
  account: string | null;
  payment_method: string | null;
  description: string | null;
}

const FALLBACK_PAYMENT_METHODS: PaymentMethodOption[] = [
  { id: 1, name: "PAGOMOVIL", has_igtf: false },
  { id: 2, name: "TRANSFERENCIA", has_igtf: false },
  { id: 3, name: "ZELLE", has_igtf: true },
  { id: 4, name: "EFECTIVO", has_igtf: false },
];

export function getFallbackPaymentMethods() {
  return FALLBACK_PAYMENT_METHODS;
}

export function createInvoicePaymentDefault(
  source: InvoicePaymentSource = "existing",
): InvoiceFormValues["payments"][0] {
  return {
    source,
    payment_id: undefined,
    account_id: undefined,
    payment_method_id: undefined,
    amount: 0,
    reference: "",
  };
}

export function getDefaultInvoiceFormValues(
  paymentSource: InvoicePaymentSource = "existing",
): InvoiceFormValues {
  return {
    client_id: undefined as unknown as number,
    dollar: 0,
    dollar_date: new Date().toISOString().split("T")[0],
    items: [{ service_id: undefined as unknown as number, quantity: 1, exempt: 0, total: 0 }],
    taxes: KNOWN_TAXES.map((tax) => ({
      tax_id: tax.tax_id,
      enabled: false,
      percentage: tax.percentage,
    })),
    payments: [createInvoicePaymentDefault(paymentSource)],
  };
}

export function buildInvoiceCalculatePayload(values: InvoiceFormValues) {
  const taxes = values.taxes
    .filter((tax) => tax.enabled)
    .map((tax) => ({
      tax_id: tax.tax_id,
      ...(tax.percentage ? { percentage: tax.percentage } : {}),
    }));

  const payments = values.payments
    .filter((payment) => payment.amount > 0)
    .map((payment) => ({
      ...(payment.payment_id ? { payment_id: payment.payment_id } : {}),
      ...(payment.account_id ? { account_id: payment.account_id } : {}),
      ...(payment.payment_method_id ? { payment_method_id: payment.payment_method_id } : {}),
      amount: payment.amount,
      ...(payment.reference ? { reference: payment.reference } : {}),
    }));

  return {
    dollar: values.dollar,
    items: values.items.map((item) => ({ total: item.total, exempt: item.exempt })),
    taxes: taxes.length > 0 ? taxes : undefined,
    payments: payments.length > 0 ? payments : undefined,
  };
}

export function buildCreateInvoicePayload(
  values: InvoiceFormValues,
  calcResult: CalculateInvoiceResponse["data"],
): CreateInvoiceRequest {
  const taxes = values.taxes.filter((tax) => tax.enabled);
  const payments = values.payments
    .filter((payment) => payment.amount > 0)
    .map((payment) => {
      const calculatedPayment = calcResult.payments.find(
        (item) =>
          (payment.payment_id ? item.payment_id === payment.payment_id : false) ||
          (!payment.payment_id && item.payment_method_id === payment.payment_method_id),
      );

      return {
        ...(payment.payment_id ? { payment_id: payment.payment_id } : {}),
        ...(payment.account_id ? { account_id: payment.account_id } : {}),
        ...(payment.payment_method_id ? { payment_method_id: payment.payment_method_id } : {}),
        amount: payment.amount,
        reference: payment.reference ?? "",
        igtf: calculatedPayment?.igtf ?? 0,
      };
    });

  return {
    client_id: values.client_id,
    sub_total: calcResult.sub_total,
    exempt_amount: calcResult.exempt_amount,
    base_amount: calcResult.base_amount,
    total: calcResult.total,
    total_to_pay: calcResult.total_to_pay,
    dollar: values.dollar,
    dollar_date: values.dollar_date,
    items: values.items.map((item) => ({
      service_id: item.service_id,
      quantity: item.quantity,
      exempt: item.exempt,
      total: item.total,
    })),
    payments,
    taxes:
      taxes.length > 0
        ? calcResult.taxes.map((tax) => ({
            tax_id: tax.tax_id,
            percentage: tax.percentage,
            base_amount: calcResult.base_amount,
            amount: tax.amount,
          }))
        : undefined,
  };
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