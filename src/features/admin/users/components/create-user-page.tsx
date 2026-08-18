"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2, UserCog } from "lucide-react";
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
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Form } from "@/shared/components/ui/form";
import { useCreateUser } from "@/shared/hooks/use-users";
import type { CreateUserRequest } from "@/shared/lib/api/types";

const userFormSchema = basePersonFormSchema.refine(
  passwordConfirmationRefinement.validate,
  {
    message: passwordConfirmationRefinement.message,
    path: passwordConfirmationRefinement.path,
  },
);

type UserFormValues = z.infer<typeof userFormSchema>;

export function CreateUserPage() {
  const router = useRouter();
  const createMutation = useCreateUser();

  const form = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: { ...BASE_PERSON_DEFAULTS },
  });

  function handleSubmit(values: CreateUserRequest) {
    createMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Usuario creado exitosamente");
        router.push("/admin/persons/users");
      },
      onError: (error) => {
        handleFormSubmitError(error, form, {
          defaultMessage: "Error al crear el usuario",
        });
      },
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <AdminFormPageShell
          title="Nuevo Usuario"
          description="Cree un nuevo usuario administrativo dentro del bloque de Personas."
          backHref="/admin/persons/users"
          backLabel="Volver a usuarios"
          icon={UserCog}
        >
          <Card>
            <CardHeader>
              <CardTitle>Datos del usuario</CardTitle>
              <CardDescription>
                Complete la ficha personal y defina sus credenciales de acceso.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <NameFieldsGroup form={form} />
              <DocumentFieldsGroup form={form} />
              <PhoneFieldsGroup form={form} />
              <PersonalDataFieldsGroup form={form} />
              <CredentialsFieldsGroup
                form={form}
                emailPlaceholder="usuario@email.com"
              />
            </CardContent>
            <CardFooter className="justify-end gap-2 border-t">
              <Button asChild type="button" variant="outline">
                <Link href="/admin/persons/users">Cancelar</Link>
              </Button>
              <Button
                type="submit"
                className="bg-petroleo hover:bg-petroleo/90"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Crear Usuario
              </Button>
            </CardFooter>
          </Card>
        </AdminFormPageShell>
      </form>
    </Form>
  );
}