import { parseISO } from "date-fns";
import { z } from "zod";

import {
  BASE_PERSON_DEFAULTS,
  basePersonFormSchema,
  passwordConfirmationRefinement,
} from "@/features/admin/shared/components/shared-form-schema";
import type { CreateClientRequest } from "@/shared/lib/api/types";

const today = new Date().toISOString().split("T")[0];

const clientOptionalPaymentSchema = z.object({
  amount: z.number().nullable(),
  date: z.string(),
  reference: z.string().nullable(),
  account_id: z.number().nullable(),
  payment_method_id: z.number().nullable(),
  dollar: z.number().nullable(),
  dollar_date: z.string(),
  description: z.string().nullable(),
});

export const clientFormSchema = basePersonFormSchema
  .extend({
    plan_id: z.number({ message: "Plan requerido" }).int().positive("Plan requerido"),
    subscription_amount: z.number().positive("Monto de suscripción requerido"),
    months: z.number().int("Meses inválidos").min(1, "Meses requeridos"),
    payment_enabled: z.boolean(),
    payment: clientOptionalPaymentSchema,
  })
  .refine(passwordConfirmationRefinement.validate, {
    message: passwordConfirmationRefinement.message,
    path: passwordConfirmationRefinement.path,
  })
  .superRefine((values, ctx) => {
    if (!values.payment_enabled) {
      return;
    }

    if (!values.payment.amount || values.payment.amount <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["payment", "amount"],
        message: "Monto debe ser positivo",
      });
    }

    if (!values.payment.date) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["payment", "date"],
        message: "Fecha de pago requerida",
      });
    }

    if (!values.payment.dollar || values.payment.dollar <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["payment", "dollar"],
        message: "Tasa debe ser positiva",
      });
    }

    if (!values.payment.dollar_date) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["payment", "dollar_date"],
        message: "Fecha de tasa requerida",
      });
    }
  });

export type ClientFormValues = z.infer<typeof clientFormSchema>;

export function getDefaultCreateClientFormValues(): ClientFormValues {
  return {
    ...BASE_PERSON_DEFAULTS,
    plan_id: undefined as unknown as number,
    subscription_amount: 0,
    months: 1,
    payment_enabled: false,
    payment: {
      amount: null,
      date: today,
      reference: "",
      account_id: null,
      payment_method_id: null,
      dollar: null,
      dollar_date: today,
      description: "",
    },
  };
}

export function buildCreateClientPayload(
  values: ClientFormValues,
): CreateClientRequest {
  const {
    plan_id,
    subscription_amount,
    months,
    payment_enabled,
    payment,
    ...personData
  } = values;

  return {
    ...personData,
    plan_id,
    subscription_amount,
    months,
    payments: payment_enabled
      ? [
          {
            amount: payment.amount ?? 0,
            date: payment.date,
            reference: payment.reference || null,
            account_id: payment.account_id,
            payment_method_id: payment.payment_method_id,
            dollar: payment.dollar ?? null,
            dollar_date: payment.dollar_date || null,
            description: payment.description || null,
          },
        ]
      : [],
  };
}

export function parseCreateClientFormDate(value?: string | null) {
  if (!value) {
    return undefined;
  }

  const parsedDate = parseISO(value);
  return Number.isNaN(parsedDate.getTime()) ? undefined : parsedDate;
}