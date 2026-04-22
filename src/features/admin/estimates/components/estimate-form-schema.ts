import { parseISO } from "date-fns";
import { z } from "zod";

import type { CreateEstimateRequest } from "@/shared/lib/api/types";

export const estimateItemSchema = z.object({
  service_id: z.number().optional(),
  service_name: z.string().optional(),
  quantity: z.number().min(0.01, "Cantidad requerida"),
  amount: z.number().min(0, "Monto requerido"),
  description: z.string().optional(),
});

export const estimateFormSchema = z.object({
  lawyer_id: z.number({ message: "Abogado requerido" }),
  client_id: z.number({ message: "Cliente requerido" }),
  subject_id: z.number({ message: "Materia requerida" }),
  currency: z.number().min(0.01, "Tasa requerida"),
  currency_date: z.string().min(1, "Fecha de tasa requerida"),
  come_from_case: z.number({ message: "Caso origen requerido" }),
  description: z.string().optional(),
  items: z.array(estimateItemSchema).min(1, "Al menos un item requerido"),
});

export type EstimateFormValues = z.infer<typeof estimateFormSchema>;

export interface LawyerOption {
  id: string | number;
  name: string;
}

export interface ClientOption {
  id: string | number;
  name: string;
}

export interface SubjectOption {
  id: number | string;
  name: string;
}

export interface CaseOption {
  id: number | string;
  code: string;
}

export interface EstimateFormDefaults {
  lawyer_id?: number;
  client_id?: number;
  subject_id?: number;
  come_from_case?: number;
}

export interface EstimateLockedFields {
  client_id?: boolean;
  come_from_case?: boolean;
}

export function getDefaultEstimateFormValues(
  defaults?: EstimateFormDefaults,
): EstimateFormValues {
  return {
    lawyer_id: defaults?.lawyer_id ?? (undefined as unknown as number),
    client_id: defaults?.client_id ?? (undefined as unknown as number),
    subject_id: defaults?.subject_id ?? (undefined as unknown as number),
    currency: 0,
    currency_date: new Date().toISOString().split("T")[0],
    come_from_case: defaults?.come_from_case ?? (undefined as unknown as number),
    description: "",
    items: [{ service_id: undefined, service_name: "", quantity: 1, amount: 0, description: "" }],
  };
}

export function parseEstimateFormDate(value?: string | null) {
  if (!value) return undefined;
  const parsedDate = parseISO(value);
  return Number.isNaN(parsedDate.getTime()) ? undefined : parsedDate;
}

export function formatEstimateCurrency(value: number) {
  return new Intl.NumberFormat("es-VE", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

export function buildCreateEstimatePayload(values: EstimateFormValues): CreateEstimateRequest {
  return {
    lawyer_id: values.lawyer_id,
    client_id: values.client_id,
    subject_id: values.subject_id,
    currency: values.currency,
    currency_date: values.currency_date,
    come_from_case: values.come_from_case,
    description: values.description ?? null,
    items: values.items.map((item) => ({
      service_id: item.service_id ?? null,
      service_name: item.service_name,
      quantity: item.quantity,
      amount: item.amount,
      description: item.description ?? null,
    })),
  };
}