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
import { Loader2, Scale, MapPin /*, UserSearch */ } from "lucide-react";
import { useSubjects, useCodePhones } from "@/shared/hooks/use-catalogs";
import { useAvailabilities } from "@/shared/hooks/use-availabilities";
// import { useUsers } from "@/shared/hooks/use-users";
// import type { ApiAdminUser } from "@/shared/lib/api/types";
import {
  basePersonFormSchema,
  passwordConfirmationRefinement,
  BASE_PERSON_DEFAULTS,
} from "@/features/admin/shared/components/shared-form-schema";
import {
  NameFieldsGroup,
  DocumentFieldsGroup,
  PhoneFieldsGroup,
  PersonalDataFieldsGroup,
  CredentialsFieldsGroup,
} from "@/features/admin/shared/components/shared-form-fields";
import {
  SubjectsCheckboxGroup,
  AvailabilitiesCheckboxGroup,
} from "./lawyer-checkbox-groups";

// ─── Schema ───────────────────────────────────────────────────────────────────

const lawyerFormSchema = basePersonFormSchema
  .extend({
    code_inpre: z.string().min(1, "Código INPRE requerido"),
    address: z.string().optional().nullable(),
    availabilities: z.array(z.number()).min(1, "Seleccione al menos una disponibilidad"),
    subjects: z.array(z.number()).min(1, "Seleccione al menos una materia"),
  })
  .refine(passwordConfirmationRefinement.validate, {
    message: passwordConfirmationRefinement.message,
    path: passwordConfirmationRefinement.path,
  });

type LawyerFormValues = z.infer<typeof lawyerFormSchema>;

interface CreateLawyerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: LawyerFormValues) => void;
  isLoading?: boolean;
}

export function CreateLawyerDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
}: CreateLawyerDialogProps) {
  const { data: subjectsData } = useSubjects();
  const { data: availabilitiesData } = useAvailabilities();
  // const { data: usersData, isLoading: usersLoading } = useUsers({ per_page: 100 });

  const subjects = Array.isArray(subjectsData)
    ? subjectsData
    : subjectsData?.data ?? [];
  const availabilities = availabilitiesData?.data ?? [];
  // const users = usersData?.data ?? [];

  const form = useForm<LawyerFormValues>({
    resolver: zodResolver(lawyerFormSchema),
    defaultValues: {
      ...BASE_PERSON_DEFAULTS,
      code_inpre: "",
      address: "",
      availabilities: [],
      subjects: [],
    },
  });

  React.useEffect(() => {
    if (!open) form.reset();
  }, [open, form]);

  // function handleUserSelect(userId: string) {
  //   if (userId === "__none__") {
  //     form.reset({
  //       ...BASE_PERSON_DEFAULTS,
  //       code_inpre: "",
  //       address: "",
  //       availabilities: [],
  //       subjects: [],
  //     });
  //     return;
  //   }
  //   const user = users.find((u) => String(u.id) === userId) as ApiAdminUser | undefined;
  //   if (!user) return;
  //
  //   form.setValue("name", user.name ?? "");
  //   form.setValue("second_name", user.second_name ?? "");
  //   form.setValue("last_name", user.last_name ?? "");
  //   form.setValue("second_last_name", user.second_last_name ?? "");
  //   form.setValue("type", (user.type as "V" | "E" | "J" | "G" | "P") ?? "V");
  //   form.setValue("identification", user.identification ?? "");
  //   form.setValue("year_of_birth", user.year_of_birth ?? "");
  //   form.setValue("gender", (user.gender as "M" | "F" | "O") ?? "M");
  //   form.setValue("email", user.email ?? "");
  //   form.setValue("address", user.address ?? "");
  // }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[650px] max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-petroleo/10">
              <Scale className="h-5 w-5 text-petroleo" />
            </div>
            <div>
              <DialogTitle className="text-lg">Nuevo Abogado</DialogTitle>
              <DialogDescription className="text-xs">
                Registre un nuevo abogado asociado en la plataforma
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Separator />

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {/* ── Importar desde usuario existente (deshabilitado temporalmente) ──
          <div className="mb-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <UserSearch className="h-4 w-4" />
              Importar datos de usuario existente
            </div>
            <div className="rounded-lg border border-dashed border-petroleo/30 bg-petroleo/5 p-3">
              <Select onValueChange={handleUserSelect}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={usersLoading ? "Cargando usuarios..." : "Seleccionar usuario (opcional)"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">— Ninguno (formulario vacío) —</SelectItem>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={String(user.id)}>
                      {user.name} {user.last_name} — {user.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Al seleccionar un usuario se rellenarán automáticamente los campos compartidos.
                Solo deberá completar INPRE, materias, disponibilidades y contraseña.
              </p>
            </div>
          </div>
          */}

          <Form {...form}>
            <form
              id="create-lawyer-form"
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-5"
            >
              <NameFieldsGroup form={form} namePlaceholder="María" secondNamePlaceholder="José" lastNamePlaceholder="González" secondLastNamePlaceholder="Ramírez" />
              <DocumentFieldsGroup form={form} />

              {/* Teléfono + INPRE */}
              <PhoneFieldsGroup form={form} cols={4}>
                <FormField
                  control={form.control}
                  name="code_inpre"
                  render={({ field }) => (
                    <FormItem className="col-span-2">
                      <FormLabel>Código INPRE *</FormLabel>
                      <FormControl>
                        <Input placeholder="INPRE-12345" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </PhoneFieldsGroup>

              <PersonalDataFieldsGroup form={form} />

              {/* Dirección */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  Dirección
                </div>
                <div className="rounded-lg border border-border/60 bg-muted/30 p-3">
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input placeholder="Av. Libertador, Caracas" {...field} value={field.value ?? ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <SubjectsCheckboxGroup form={form} subjects={subjects} />

              <AvailabilitiesCheckboxGroup form={form} availabilities={availabilities} />

              <CredentialsFieldsGroup form={form} emailPlaceholder="abogado@email.com" />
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
            form="create-lawyer-form"
            disabled={isLoading}
            className="bg-petroleo hover:bg-petroleo/90"
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Crear Abogado
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
