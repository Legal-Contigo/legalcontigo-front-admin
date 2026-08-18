"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Loader2, MapPin, Scale } from "lucide-react";
import { toast } from "sonner";
import { handleFormSubmitError } from "@/shared/lib/forms";

import { AdminFormPageShell } from "@/features/admin/shared/components/admin-form-page-shell";
import {
  BASE_PERSON_DEFAULTS,
  basePersonFormSchema,
  passwordConfirmationRefinement,
} from "@/features/admin/shared/components/shared-form-schema";
import {
  CredentialsFieldsGroup,
  DocumentFieldsGroup,
  NameFieldsGroup,
  PersonalDataFieldsGroup,
  PhoneFieldsGroup,
} from "@/features/admin/shared/components/shared-form-fields";
import {
  AvailabilitiesCheckboxGroup,
  SubjectsCheckboxGroup,
} from "@/features/admin/lawyers/components/lawyer-checkbox-groups";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/components/ui/form";
import { Input } from "@/shared/components/ui/input";
import { useAvailabilities } from "@/shared/hooks/use-availabilities";
import { useSubjects } from "@/shared/hooks/use-catalogs";
import { useCreateLawyer } from "@/shared/hooks/use-lawyers";
import type { CreateLawyerRequest } from "@/shared/lib/api/types";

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

export function CreateLawyerPage() {
  const router = useRouter();
  const createMutation = useCreateLawyer();
  const { data: subjectsData } = useSubjects({ remove_pagination: 1 });
  const { data: availabilitiesData } = useAvailabilities({ per_page: 100 });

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

  const selectedSubjects = useWatch({ control: form.control, name: "subjects" }) ?? [];
  const selectedAvailabilities = useWatch({ control: form.control, name: "availabilities" }) ?? [];

  function handleSubmit(values: CreateLawyerRequest) {
    createMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Abogado creado exitosamente");
        router.push("/admin/persons/lawyers");
      },
      onError: (error) => {
        handleFormSubmitError(error, form, {
          defaultMessage: "Error al crear el abogado",
        });
      },
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <AdminFormPageShell
          title="Nuevo Abogado"
          description="Alta completa del abogado asociado dentro del bloque de Personas."
          backHref="/admin/persons/lawyers"
          backLabel="Volver a abogados"
          icon={Scale}
          aside={
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Resumen de alta</CardTitle>
                <CardDescription>
                  Verifique los elementos mínimos antes de guardar.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/30 px-3 py-2">
                  <span className="text-muted-foreground">Materias</span>
                  <span className="font-semibold">{selectedSubjects.length}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/30 px-3 py-2">
                  <span className="text-muted-foreground">Disponibilidades</span>
                  <span className="font-semibold">{selectedAvailabilities.length}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Esta alta requiere información personal, credenciales, INPRE y configuración operativa.
                </p>
              </CardContent>
            </Card>
          }
        >
          <Card>
            <CardHeader>
              <CardTitle>Ficha del abogado</CardTitle>
              <CardDescription>
                Complete los datos personales, operativos y de acceso.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <NameFieldsGroup
                form={form}
                namePlaceholder="María"
                secondNamePlaceholder="José"
                lastNamePlaceholder="González"
                secondLastNamePlaceholder="Ramírez"
              />
              <DocumentFieldsGroup form={form} />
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
                          <Input
                            placeholder="Av. Libertador, Caracas"
                            {...field}
                            value={field.value ?? ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <SubjectsCheckboxGroup form={form} subjects={subjects} />
              <AvailabilitiesCheckboxGroup
                form={form}
                availabilities={availabilities}
              />
              <CredentialsFieldsGroup
                form={form}
                emailPlaceholder="abogado@email.com"
              />
            </CardContent>
            <CardFooter className="justify-end gap-2 border-t">
              <Button asChild type="button" variant="outline">
                <Link href="/admin/persons/lawyers">Cancelar</Link>
              </Button>
              <Button
                type="submit"
                className="bg-petroleo hover:bg-petroleo/90"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Crear Abogado
              </Button>
            </CardFooter>
          </Card>
        </AdminFormPageShell>
      </form>
    </Form>
  );
}