"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/components/ui/form";
import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Loader2, UserCog, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import type { ApiAdminUser, UpdateUserRequest } from "@/shared/lib/api/types";
import {
  NameFieldsGroup,
  DocumentFieldsGroup,
  PhoneFieldsGroup,
  PersonalDataFieldsGroup,
} from "@/features/admin/shared/components/shared-form-fields";

// ─── Schema ───────────────────────────────────────────────────────────────────

const editUserFormSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  second_name: z.string().optional().nullable(),
  last_name: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
  second_last_name: z.string().optional().nullable(),
  type: z.enum(["V", "E", "J", "G", "P"]),
  identification: z.string().min(4, "Cédula/RIF inválido"),
  code: z.string().min(3, "Seleccione un código"),
  phone: z.string().min(7, "Teléfono inválido"),
  year_of_birth: z.string().min(1, "Seleccione una fecha de nacimiento"),
  gender: z.enum(["M", "F", "O"]),
  email: z.string().email("Correo electrónico inválido"),
  is_active: z.boolean(),
});

import type { UseFormReturn } from "react-hook-form";

export type EditUserFormValues = z.infer<typeof editUserFormSchema>;

interface EditUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: ApiAdminUser | null;
  onSubmit: (data: UpdateUserRequest, form: UseFormReturn<EditUserFormValues>) => void | Promise<void>;
  isLoading?: boolean;
}

export function EditUserDialog({
  open,
  onOpenChange,
  user,
  onSubmit,
  isLoading = false,
}: EditUserDialogProps) {
  const form = useForm<EditUserFormValues>({
    resolver: zodResolver(editUserFormSchema),
    defaultValues: {
      name: "",
      second_name: "",
      last_name: "",
      second_last_name: "",
      type: "V",
      identification: "",
      code: "0414",
      phone: "",
      year_of_birth: "",
      gender: "M",
      email: "",
      is_active: true,
    },
  });

  React.useEffect(() => {
    if (open && user) {
      const isActive =
        user.is_active === true ||
        user.is_active === "1" ||
        String(user.is_active) === "1";

      const validTypes: Array<"V" | "E" | "J" | "G" | "P"> = [
        "V",
        "E",
        "J",
        "G",
        "P",
      ];
      const validGenders: Array<"M" | "F" | "O"> = ["M", "F", "O"];

      const docType = validTypes.includes(user.type as "V" | "E" | "J" | "G" | "P")
        ? (user.type as "V" | "E" | "J" | "G" | "P")
        : "V";

      const userGender = validGenders.includes(
        user.gender as "M" | "F" | "O",
      )
        ? (user.gender as "M" | "F" | "O")
        : "M";

      const codeVal = user.code || "0414";
      const phoneVal = user.phone || "";

      form.reset({
        name: user.name || "",
        second_name: user.second_name || "",
        last_name: user.last_name || "",
        second_last_name: user.second_last_name || "",
        type: docType,
        identification: user.identification || "",
        code: codeVal,
        phone: phoneVal,
        year_of_birth: user.year_of_birth ? user.year_of_birth.slice(0, 10) : "",
        gender: userGender,
        email: user.email || "",
        is_active: isActive,
      });
    } else if (!open) {
      form.reset();
    }
  }, [open, user, form]);

  function handleFormSubmit(values: EditUserFormValues) {
    if (!user) return;

    const payload: UpdateUserRequest = {};

    if (values.name && values.name !== user.name) {
      payload.name = values.name;
    }

    const currentSecondName = user.second_name || "";
    const newSecondName = values.second_name || "";
    if (newSecondName !== currentSecondName) {
      payload.second_name = newSecondName || null;
    }

    if (values.last_name && values.last_name !== user.last_name) {
      payload.last_name = values.last_name;
    }

    const currentSecondLastName = user.second_last_name || "";
    const newSecondLastName = values.second_last_name || "";
    if (newSecondLastName !== currentSecondLastName) {
      payload.second_last_name = newSecondLastName || null;
    }

    if (values.type && values.type !== user.type) {
      payload.type = values.type;
    }

    if (values.identification && values.identification !== user.identification) {
      payload.identification = values.identification;
    }

    const currentCode = user.code || "";
    if (values.code && values.code !== currentCode) {
      payload.code = values.code;
    }

    const currentPhone = user.phone || "";
    if (values.phone && values.phone !== currentPhone) {
      payload.phone = values.phone;
    }

    const currentBirth = user.year_of_birth ? user.year_of_birth.slice(0, 10) : "";
    if (values.year_of_birth && values.year_of_birth !== currentBirth) {
      payload.year_of_birth = values.year_of_birth;
    }

    if (values.gender && values.gender !== user.gender) {
      payload.gender = values.gender;
    }

    if (values.email && values.email !== user.email) {
      payload.email = values.email;
    }

    const currentIsActive =
      user.is_active === true ||
      user.is_active === "1" ||
      String(user.is_active) === "1";

    if (values.is_active !== undefined && values.is_active !== currentIsActive) {
      payload.is_active = values.is_active;
    }

    if (Object.keys(payload).length === 0) {
      toast.info("No se detectaron cambios");
      onOpenChange(false);
      return;
    }

    onSubmit(payload, form);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-petroleo/10">
              <UserCog className="h-5 w-5 text-petroleo" />
            </div>
            <div>
              <DialogTitle className="text-lg">Editar Usuario</DialogTitle>
              <DialogDescription className="text-xs">
                Modifique la información del usuario y su estado en el sistema
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Separator />

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <Form {...form}>
            <form
              id="edit-user-form"
              onSubmit={form.handleSubmit(handleFormSubmit)}
              className="space-y-5"
            >
              <NameFieldsGroup form={form as unknown as Parameters<typeof NameFieldsGroup>[0]["form"]} />
              <DocumentFieldsGroup form={form as unknown as Parameters<typeof DocumentFieldsGroup>[0]["form"]} />
              <PhoneFieldsGroup form={form as unknown as Parameters<typeof PhoneFieldsGroup>[0]["form"]} />
              <PersonalDataFieldsGroup form={form as unknown as Parameters<typeof PersonalDataFieldsGroup>[0]["form"]} />

              {/* Email & Estado */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  Cuenta y Estado
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-border/60 bg-muted/30 p-3">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Correo Electrónico *</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="usuario@email.com"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="is_active"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-1.5">
                          <ShieldCheck className="h-3.5 w-3.5 text-petroleo" />
                          Estado del Usuario *
                        </FormLabel>
                        <Select
                          value={field.value ? "active" : "inactive"}
                          onValueChange={(val) => field.onChange(val === "active")}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccione estado" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="active">Activo</SelectItem>
                            <SelectItem value="inactive">Inactivo</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </form>
          </Form>
        </div>

        <Separator />

        <div className="flex items-center justify-end gap-2 px-6 py-4">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form="edit-user-form"
            disabled={isLoading}
            className="bg-petroleo hover:bg-petroleo/90"
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Guardar Cambios
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
