"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { Loader2 } from "lucide-react";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { useSubjects, useCodePhones } from "@/shared/hooks/use-catalogs";
import { useAvailabilities } from "@/shared/hooks/use-availabilities";
import {
  basePersonFormSchema,
  passwordConfirmationRefinement,
  BASE_PERSON_DEFAULTS,
} from "./shared-form-schema";
import {
  NameFieldsGroup,
  DocumentFieldsGroup,
  PhoneFieldsGroup,
  PersonalDataFieldsGroup,
  CredentialsFieldsGroup,
} from "./shared-form-fields";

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
  const { data: subjectsData } = useSubjects({ remove_pagination: true });
  const { data: availabilitiesData } = useAvailabilities();

  const subjects = Array.isArray(subjectsData)
    ? subjectsData
    : subjectsData?.data ?? [];
  const availabilities = availabilitiesData?.data ?? [];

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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[650px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nuevo Abogado</DialogTitle>
          <DialogDescription>
            Registre un nuevo abogado asociado en la plataforma.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dirección</FormLabel>
                  <FormControl>
                    <Input placeholder="Av. Libertador, Caracas" {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Materias */}
            <FormField
              control={form.control}
              name="subjects"
              render={() => (
                <FormItem>
                  <FormLabel>Materias de especialidad *</FormLabel>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {subjects.map((subject) => (
                      <FormField
                        key={subject.id}
                        control={form.control}
                        name="subjects"
                        render={({ field }) => (
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(Number(subject.id))}
                                onCheckedChange={(checked) => {
                                  const val = Number(subject.id);
                                  field.onChange(
                                    checked
                                      ? [...field.value, val]
                                      : field.value.filter((v: number) => v !== val),
                                  );
                                }}
                              />
                            </FormControl>
                            <FormLabel className="text-sm font-normal cursor-pointer">
                              {subject.name}
                            </FormLabel>
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Disponibilidades */}
            <FormField
              control={form.control}
              name="availabilities"
              render={() => (
                <FormItem>
                  <FormLabel>Horarios disponibles *</FormLabel>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {availabilities.map((avail) => (
                      <FormField
                        key={avail.id}
                        control={form.control}
                        name="availabilities"
                        render={({ field }) => (
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(Number(avail.id))}
                                onCheckedChange={(checked) => {
                                  const val = Number(avail.id);
                                  field.onChange(
                                    checked
                                      ? [...field.value, val]
                                      : field.value.filter((v: number) => v !== val),
                                  );
                                }}
                              />
                            </FormControl>
                            <FormLabel className="text-sm font-normal cursor-pointer">
                              {avail.name} ({avail.since} - {avail.until})
                            </FormLabel>
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <CredentialsFieldsGroup form={form} emailPlaceholder="abogado@email.com" />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading} className="bg-petroleo hover:bg-petroleo/90">
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Crear Abogado
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
