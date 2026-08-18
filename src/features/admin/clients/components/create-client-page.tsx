"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { handleFormSubmitError } from "@/shared/lib/forms";

import {
  buildCreateClientPayload,
  clientFormSchema,
  getDefaultCreateClientFormValues,
  type ClientFormValues,
} from "./create-client-form-schema";
import { CreateClientPaymentFields } from "./create-client-payment-fields";
import { CreateClientSubscriptionFields } from "./create-client-subscription-fields";
import { AdminFormPageShell } from "@/features/admin/shared/components/admin-form-page-shell";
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
import { useAccountsList } from "@/shared/hooks/use-accounts";
import { useCreateClient } from "@/shared/hooks/use-clients";
import { usePaymentMethodsList } from "@/shared/hooks/use-payment-methods";
import { usePlans } from "@/shared/hooks/use-plans";

export function CreateClientPage() {
  const router = useRouter();
  const createMutation = useCreateClient();
  const { data: plansData } = usePlans({ per_page: 100 });
  const { data: accountsData } = useAccountsList({ per_page: 100 });
  const { data: methodsData } = usePaymentMethodsList({ per_page: 100 });

  const plans = plansData?.data ?? [];
  const accounts = accountsData?.data ?? [];
  const methods = methodsData?.data ?? [];

  const form = useForm<ClientFormValues>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: getDefaultCreateClientFormValues(),
  });

  function handleSubmit(values: ClientFormValues) {
    const payload = buildCreateClientPayload(values);

    createMutation.mutate(payload, {
      onSuccess: () => {
        toast.success("Cliente creado exitosamente");
        router.push("/admin/persons/clients");
      },
      onError: (error) => {
        handleFormSubmitError(error, form, {
          defaultMessage: "Error al crear el cliente",
        });
      },
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <AdminFormPageShell
          title="Nuevo Cliente"
          description="Registre un nuevo cliente con su suscripción inicial dentro del bloque de Personas."
          backHref="/admin/persons/clients"
          backLabel="Volver a clientes"
          icon={UserCheck}
        >
          <Card>
            <CardHeader>
              <CardTitle>Datos del cliente</CardTitle>
              <CardDescription>
                Complete la información personal, las credenciales de acceso y la suscripción inicial.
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

              <CreateClientSubscriptionFields form={form} plans={plans} />
              <CreateClientPaymentFields
                form={form}
                accounts={accounts}
                methods={methods}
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