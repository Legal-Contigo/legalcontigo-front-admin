"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { format, parseISO } from "date-fns";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2, Receipt } from "lucide-react";
import { toast } from "sonner";
import { handleFormSubmitError } from "@/shared/lib/forms";

import { AdminFormPageShell } from "@/features/admin/shared/components/admin-form-page-shell";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { DatePicker } from "@/shared/components/ui/date-picker";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/components/ui/form";
import { Input } from "@/shared/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Textarea } from "@/shared/components/ui/textarea";
import { useAccountsList } from "@/shared/hooks/use-accounts";
import { useCreatePayment } from "@/shared/hooks/use-payment-records";
import { usePaymentMethodsList } from "@/shared/hooks/use-payment-methods";
import { getAccountCurrencyCode, type CreatePaymentRequest } from "@/shared/lib/api";

const paymentFormSchema = z.object({
  amount: z.number().positive("Monto debe ser positivo"),
  reference: z.string().nullable().optional(),
  account_id: z.number().nullable().optional(),
  payment_method_id: z.number().nullable().optional(),
  dollar: z.number().positive("Tasa debe ser positiva"),
  dollar_date: z.string().min(1, "Fecha de tasa requerida"),
  description: z.string().nullable().optional(),
});

type PaymentFormValues = z.infer<typeof paymentFormSchema>;

function parsePaymentFormDate(value?: string | null) {
  if (!value) {
    return undefined;
  }

  const parsedDate = parseISO(value);
  return Number.isNaN(parsedDate.getTime()) ? undefined : parsedDate;
}

export function CreatePaymentPage() {
  const router = useRouter();
  const createMutation = useCreatePayment();
  const { data: accountsData } = useAccountsList({ per_page: 100 });
  const { data: methodsData } = usePaymentMethodsList({ per_page: 100 });

  const accounts = Array.isArray(accountsData) ? accountsData : accountsData?.data ?? [];
  const methods = Array.isArray(methodsData) ? methodsData : methodsData?.data ?? [];

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      amount: 0,
      reference: "",
      account_id: null,
      payment_method_id: null,
      dollar: 0,
      dollar_date: new Date().toISOString().split("T")[0],
      description: "",
    },
  });

  function handleSubmit(values: CreatePaymentRequest) {
    createMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Pago creado exitosamente");
        router.push("/admin/finance/payments");
      },
      onError: (error) => {
        handleFormSubmitError(error, form, {
          defaultMessage: "Error al crear el pago",
        });
      },
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <AdminFormPageShell
          title="Nuevo Pago"
          description="Alta independiente dentro de Finanzas. El modal queda reservado para subflujos contextuales."
          backHref="/admin/finance/payments"
          backLabel="Volver a pagos"
          icon={Receipt}
        >
          <Card>
            <CardHeader>
              <CardTitle>Datos del pago</CardTitle>
              <CardDescription>
                Registre manualmente un pago desde el módulo financiero.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Monto (Bs.) *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={field.value ?? ""}
                          onChange={(event) =>
                            field.onChange(
                              event.target.value ? Number(event.target.value) : 0,
                            )
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="reference"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Referencia</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Nro. referencia"
                          {...field}
                          value={field.value ?? ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="account_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cuenta</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(value ? Number(value) : null)}
                        value={field.value?.toString() ?? ""}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {accounts.map((account) => (
                            <SelectItem key={account.id} value={String(account.id)}>
                              {account.name} ({getAccountCurrencyCode(account)}) — Saldo: {Number(account.balance || 0).toLocaleString("es-VE")} {getAccountCurrencyCode(account)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="payment_method_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Método de pago</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(value ? Number(value) : null)}
                        value={field.value?.toString() ?? ""}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {methods.map((method) => (
                            <SelectItem key={method.id} value={String(method.id)}>
                              {method.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="dollar"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tasa de cambio *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={field.value ?? ""}
                          onChange={(event) =>
                            field.onChange(
                              event.target.value ? Number(event.target.value) : 0,
                            )
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="dollar_date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fecha de tasa *</FormLabel>
                      <FormControl>
                        <DatePicker
                          value={parsePaymentFormDate(field.value)}
                          onChange={(date) =>
                            field.onChange(date ? format(date, "yyyy-MM-dd") : "")
                          }
                          placeholder="Seleccionar fecha"
                          className="h-10"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Descripción opcional..."
                        rows={4}
                        className="resize-none"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="justify-end gap-2 border-t">
              <Button asChild type="button" variant="outline">
                <Link href="/admin/finance/payments">Cancelar</Link>
              </Button>
              <Button
                type="submit"
                className="bg-petroleo hover:bg-petroleo/90"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Crear Pago
              </Button>
            </CardFooter>
          </Card>
        </AdminFormPageShell>
      </form>
    </Form>
  );
}