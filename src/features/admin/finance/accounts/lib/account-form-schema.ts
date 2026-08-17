import { z } from "zod";

export const ACCOUNT_TYPE_OPTIONS = [
  { value: "BANCARIA", label: "Cuenta Bancaria", requiresBank: true, requiresNro: true },
  { value: "CAJA / WALLET", label: "Caja / Wallet", requiresBank: false, requiresNro: false },
  { value: "EFECTIVO", label: "Efectivo", requiresBank: false, requiresNro: false },
  { value: "Pago Movil", label: "Pago Móvil", requiresBank: true, requiresNro: false },
  { value: "Punto De Venta (PDV)", label: "Punto de Venta (PDV)", requiresBank: true, requiresNro: false },
  { value: "Biopago", label: "Biopago", requiresBank: true, requiresNro: false },
] as const;

export function isBankRequired(type?: string): boolean {
  return ["BANCARIA", "Pago Movil", "Punto De Venta (PDV)", "Biopago"].includes(type ?? "");
}

export function normalizeAccountType(type?: string): string {
  if (!type) return "BANCARIA";
  if (type.toLowerCase() === "banco") return "BANCARIA";
  if (type.toLowerCase() === "caja") return "CAJA / WALLET";
  return type;
}

export const accountFormSchema = z.object({
  name: z.string().min(2, "Nombre requerido"),
  type: z.string().min(1, "Seleccione un tipo"),
  nro_account: z.string().optional(),
  bank_id: z.number().nullable().optional(),
  currency_id: z.number().nullable().optional(),
  status: z.enum(["Activa", "Inactiva"]).optional(),
  description: z.string().optional(),
}).superRefine((value, ctx) => {
  if (isBankRequired(value.type) && !value.bank_id) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["bank_id"],
      message: "Debe seleccionar un banco para este tipo de cuenta",
    });
  }
  if (value.type === "BANCARIA" && !value.nro_account?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["nro_account"],
      message: "Número de cuenta requerido para cuentas bancarias",
    });
  }
});

export type AccountFormValues = z.infer<typeof accountFormSchema>;
