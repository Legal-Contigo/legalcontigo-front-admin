"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2, UserCheck } from "lucide-react";
import { toast } from "sonner";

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
import { useCreateClient } from "@/shared/hooks/use-clients";
import type { CreateClientRequest } from "@/shared/lib/api/types";

const clientFormSchema = basePersonFormSchema.refine(
  passwordConfirmationRefinement.validate,
  {
    message: passwordConfirmationRefinement.message,
    path: passwordConfirmationRefinement.path,
  },
);

type ClientFormValues = z.infer<typeof clientFormSchema>;

export function CreateClientPage() {
  const router = useRouter();
  const createMutation = useCreateClient();

  const form = useForm<ClientFormValues>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: { ...BASE_PERSON_DEFAULTS },
  });

  function handleSubmit(values: CreateClientRequest) {
    createMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Cliente creado exitosamente");
        router.push("/admin/persons/clients");
      },
      onError: (error) => {
        toast.error(
          error instanceof Error ? error.message : "Error al crear el cliente",
        );
      },
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <AdminFormPageShell
          title="Nuevo Cliente"
          description="Registre un nuevo cliente dentro del bloque de Personas."
          backHref="/admin/persons/clients"
          backLabel="Volver a clientes"
          icon={UserCheck}
        >
          <Card>
            <CardHeader>
              <CardTitle>Datos del cliente</CardTitle>
              <CardDescription>
                Complete la información personal y las credenciales de acceso.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <NameFieldsGroup form={form} />
              <DocumentFieldsGroup form={form} />
              <PhoneFieldsGroup form={form} />
              <PersonalDataFieldsGroup form={form} />
              <CredentialsFieldsGroup
                form={form}
                emailPlaceholder="cliente@email.com"
              />
            </CardContent>
            <CardFooter className="justify-end gap-2 border-t">
              <Button asChild type="button" variant="outline">
                <Link href="/admin/persons/clients">Cancelar</Link>
              </Button>
              <Button
                type="submit"
                className="bg-petroleo hover:bg-petroleo/90"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Crear Cliente
              </Button>
            </CardFooter>
          </Card>
        </AdminFormPageShell>
      </form>
    </Form>
  );
}