import { parseISO } from "date-fns";
import { z } from "zod";
import type { CalculateInvoiceResponse, CreateInvoiceRequest } from "@/shared/lib/api/types";

export const invoiceItemSchema = z.object({
  service_id: z.number({ message: "Servicio requerido" }),
  quantity: z.number().min(0.01, "Requerido"),
  exempt: z.number().min(0, "Mínimo 0"),
  amount: z.number().min(0, "Requerido"),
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

export const invoicePaymentsFormSchema = z.object({
  payments: z.array(invoicePaymentSchema).min(1, "Al menos un pago"),
});

export const invoiceFormSchema = z.object({
  client_id: z.number({ message: "Cliente requerido" }),
  dollar: z.number().min(0.01, "Tasa requerida"),
  dollar_date: z.string().min(1, "Fecha requerida"),
  items: z.array(invoiceItemSchema).min(1, "Al menos un item"),
  taxes: z.array(invoiceTaxSchema),
});

export type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;
export type InvoicePaymentsFormValues = z.infer<typeof invoicePaymentsFormSchema>;
export type InvoicePaymentFormValue = z.infer<typeof invoicePaymentSchema>;
export type InvoicePaymentSource = InvoicePaymentFormValue["source"];

export const KNOWN_TAXES = [
  { tax_id: 1, name: "IVA 16%", percentage: 16, calculation: "ADD" as const },
  { tax_id: 2, name: "ISLR 2%", percentage: 2, calculation: "LESS" as const },
  { tax_id: 3, name: "Municipal 3%", percentage: 3, calculation: "ADD" as const },
];

export interface ClientOption {
  id: string | number;
  name: string;
  email?: string | null;
}

export function formatInvoiceClientOptionLabel(client: Pick<ClientOption, "name" | "email">) {
  return client.email ? `${client.name} - ${client.email}` : client.name;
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
): InvoicePaymentFormValue {
  return {
    source,
    payment_id: undefined,
    account_id: undefined,
    payment_method_id: undefined,
    amount: 0,
    reference: "",
  };
}

export function getDefaultInvoicePaymentsFormValues(
  paymentSource: InvoicePaymentSource = "existing",
): InvoicePaymentsFormValues {
  return {
    payments: [createInvoicePaymentDefault(paymentSource)],
  };
}

export function getDefaultInvoiceFormValues(): InvoiceFormValues {
  return {
    client_id: undefined as unknown as number,
    dollar: 0,
    dollar_date: new Date().toISOString().split("T")[0],
    items: [{ service_id: undefined as unknown as number, quantity: 1, exempt: 0, amount: 0 }],
    taxes: KNOWN_TAXES.map((tax) => ({
      tax_id: tax.tax_id,
      enabled: false,
      percentage: tax.percentage,
    })),
  };
}

export function buildInvoiceCalculatePayload(values: InvoiceFormValues) {
  const taxes = values.taxes
    .filter((tax) => tax.enabled)
    .map((tax) => ({
      tax_id: tax.tax_id,
      ...(tax.percentage ? { percentage: tax.percentage } : {}),
    }));

  return {
    dollar: values.dollar,
    items: values.items.map((item) => ({ total: item.amount, exempt: item.exempt })),
    taxes: taxes.length > 0 ? taxes : undefined,
  };
}

export function buildCreateInvoicePayload(
  values: InvoiceFormValues,
  calcResult: CalculateInvoiceResponse["data"],
): CreateInvoiceRequest {
  const taxes = values.taxes.filter((tax) => tax.enabled);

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
      amount: item.amount,
    })),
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