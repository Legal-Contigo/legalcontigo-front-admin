import { z } from "zod";

// ─── Shared base schema for person forms (lawyer, client, user) ───────────────

export const basePersonFormSchema = z.object({
  name: z.string().min(2, "Nombre requerido"),
  second_name: z.string().optional().nullable(),
  last_name: z.string().min(2, "Apellido requerido"),
  second_last_name: z.string().optional().nullable(),
  type: z.enum(["V", "E", "J", "G", "P"]),
  identification: z.string().min(3, "Cédula requerida"),
  code: z.string().min(3, "Código de teléfono requerido"),
  phone: z.string().min(7, "Teléfono requerido"),
  year_of_birth: z.string().min(1, "Fecha de nacimiento requerida"),
  gender: z.enum(["M", "F", "O"]),
  email: z.string().email("Email inválido"),
  password: z.string().min(8, "Mínimo 8 caracteres"),
  password_confirmation: z.string().min(8, "Confirme la contraseña"),
});

export const passwordConfirmationRefinement = {
  message: "Las contraseñas no coinciden",
  path: ["password_confirmation"] as [string],
  validate: (data: { password: string; password_confirmation: string }) =>
    data.password === data.password_confirmation,
} as const;

export const BASE_PERSON_DEFAULTS = {
  name: "",
  second_name: "",
  last_name: "",
  second_last_name: "",
  type: "V" as const,
  identification: "",
  code: "0412",
  phone: "",
  year_of_birth: "",
  gender: "M" as const,
  email: "",
  password: "",
  password_confirmation: "",
};
