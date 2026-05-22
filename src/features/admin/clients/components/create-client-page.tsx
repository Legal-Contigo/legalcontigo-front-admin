"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { format, parseISO } from "date-fns";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { CreditCard, Loader2, UserCheck } from "lucide-react";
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
import { Checkbox } from "@/shared/components/ui/checkbox";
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/components/ui/form";
import { Input } from "@/shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Textarea } from "@/shared/components/ui/textarea";
import { useAccountsList } from "@/shared/hooks/use-accounts";
import { useCreateClient } from "@/shared/hooks/use-clients";
import { usePaymentMethodsList } from "@/shared/hooks/use-payment-methods";
import { usePlans } from "@/shared/hooks/use-plans";
import type { CreateClientRequest } from "@/shared/lib/api/types";

const today = new Date().toISOString().split("T")[0];

const clientOptionalPaymentSchema = z.object({
  amount: z.number().nullable(),
  date: z.string(),
  reference: z.string().nullable(),
  account_id: z.number().nullable(),
  payment_method_id: z.number().nullable(),
  dollar: z.number().nullable(),
  dollar_date: z.string(),
  description: z.string().nullable(),
});

const clientFormSchema = basePersonFormSchema
  .extend({
    plan_id: z.number({ message: "Plan requerido" }).int().positive("Plan requerido"),
    subscription_amount: z.number().positive("Monto de suscripción requerido"),
    months: z.number().int("Meses inválidos").min(1, "Meses requeridos"),
    payment_enabled: z.boolean(),
    payment: clientOptionalPaymentSchema,
  })
  .refine(passwordConfirmationRefinement.validate, {
    message: passwordConfirmationRefinement.message,
    path: passwordConfirmationRefinement.path,
  })
  .superRefine((values, ctx) => {
    if (!values.payment_enabled) {
      return;
    }

    if (!values.payment.amount || values.payment.amount <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["payment", "amount"],
        message: "Monto debe ser positivo",
      });
    }

    if (!values.payment.date) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["payment", "date"],
        message: "Fecha de pago requerida",
      });
    }

    if (!values.payment.dollar || values.payment.dollar <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["payment", "dollar"],
        message: "Tasa debe ser positiva",
      });
    }

    if (!values.payment.dollar_date) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["payment", "dollar_date"],
        message: "Fecha de tasa requerida",
      });
    }
  });

type ClientFormValues = z.infer<typeof clientFormSchema>;

function parseFormDate(value?: string | null) {
  if (!value) {
    return undefined;
  }

  const parsedDate = parseISO(value);
  return Number.isNaN(parsedDate.getTime()) ? undefined : parsedDate;
}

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
    defaultValues: {
      ...BASE_PERSON_DEFAULTS,
      plan_id: undefined as unknown as number,
      subscription_amount: 0,
      months: 1,
      payment_enabled: false,
      payment: {
        amount: null,
        date: today,
        reference: "",
        account_id: null,
        payment_method_id: null,
        dollar: null,
        dollar_date: today,
        description: "",
      },
    },
  });

  const selectedPlanId = useWatch({ control: form.control, name: "plan_id" });
  const paymentEnabled = useWatch({
    control: form.control,
    name: "payment_enabled",
  });
  const selectedPlan = plans.find((plan) => Number(plan.id) === selectedPlanId);

  function handleSubmit(values: ClientFormValues) {
    const {
      plan_id,
      subscription_amount,
      months,
      payment_enabled,
      payment,
      ...personData
    } = values;

    const payload: CreateClientRequest = {
      ...personData,
      plan_id,
      subscription_amount,
      months,
      payments: payment_enabled
        ? [
            {
              amount: payment.amount ?? 0,
              date: payment.date,
              reference: payment.reference || null,
              account_id: payment.account_id,
              payment_method_id: payment.payment_method_id,
              dollar: payment.dollar ?? null,
              dollar_date: payment.dollar_date || null,
              description: payment.description || null,
            },
          ]
        : [],
    };

    createMutation.mutate(payload, {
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

              <div className="space-y-4 rounded-lg border border-border/60 bg-muted/30 p-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <CreditCard className="h-4 w-4" />
                    Suscripción inicial
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Seleccione el plan que se asignará al cliente al momento del alta.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <FormField
                    control={form.control}
                    name="plan_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Plan *</FormLabel>
                        <Select
                          onValueChange={(value) => {
                            const planId = Number(value);
                            field.onChange(planId);

                            const plan = plans.find(
                              (candidate) => Number(candidate.id) === planId,
                            );

                            if (!plan) {
                              return;
                            }

                            const nextAmount = Number(plan.price);
                            const nextMonths = Number(plan.duration);

                            if (!Number.isNaN(nextAmount)) {
                              form.setValue("subscription_amount", nextAmount, {
                                shouldDirty: true,
                                shouldValidate: true,
                              });
                            }

                            if (!Number.isNaN(nextMonths) && nextMonths > 0) {
                              form.setValue("months", nextMonths, {
                                shouldDirty: true,
                                shouldValidate: true,
                              });
                            }
                          }}
                          value={field.value ? String(field.value) : undefined}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar plan" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {plans.map((plan) => (
                              <SelectItem key={plan.id} value={String(plan.id)}>
                                {plan.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          {selectedPlan
                            ? `Precio base Bs. ${selectedPlan.price} · ${selectedPlan.duration} mes(es)`
                            : "Al seleccionar un plan se precargan el monto y la duración."}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="subscription_amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Monto suscripción (Bs.) *</FormLabel>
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
                    name="months"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Meses *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            step="1"
                            placeholder="1"
                            value={field.value ?? ""}
                            onChange={(event) =>
                              field.onChange(
                                event.target.value ? Number(event.target.value) : 1,
                              )
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="space-y-4 rounded-lg border border-border/60 bg-muted/30 p-4">
                <FormField
                  control={form.control}
                  name="payment_enabled"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start justify-between gap-3 rounded-lg border border-dashed border-border/70 bg-background/80 p-4">
                      <div className="space-y-1">
                        <FormLabel className="text-sm font-medium">
                          Registrar pago inicial
                        </FormLabel>
                        <FormDescription>
                          Active esta opción si el cliente ya está realizando un pago al momento del alta.
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={(checked) => field.onChange(Boolean(checked))}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                {paymentEnabled ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="payment.amount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Monto pagado (Bs.) *</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                value={field.value ?? ""}
                                onChange={(event) =>
                                  field.onChange(
                                    event.target.value ? Number(event.target.value) : null,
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
                        name="payment.date"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Fecha de pago *</FormLabel>
                            <FormControl>
                              <DatePicker
                                value={parseFormDate(field.value)}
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

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="payment.dollar"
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
                                    event.target.value ? Number(event.target.value) : null,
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
                        name="payment.dollar_date"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Fecha de tasa *</FormLabel>
                            <FormControl>
                              <DatePicker
                                value={parseFormDate(field.value)}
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

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="payment.account_id"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Cuenta</FormLabel>
                            <Select
                              onValueChange={(value) =>
                                field.onChange(value === "none" ? null : Number(value))
                              }
                              value={field.value ? String(field.value) : undefined}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Seleccionar cuenta" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="none">Sin seleccionar</SelectItem>
                                {accounts.map((account) => (
                                  <SelectItem key={account.id} value={String(account.id)}>
                                    {account.name}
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
                        name="payment.payment_method_id"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Método de pago</FormLabel>
                            <Select
                              onValueChange={(value) =>
                                field.onChange(value === "none" ? null : Number(value))
                              }
                              value={field.value ? String(field.value) : undefined}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Seleccionar método" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="none">Sin seleccionar</SelectItem>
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

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="payment.reference"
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

                      <FormField
                        control={form.control}
                        name="payment.description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Observación</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Detalle opcional del pago"
                                {...field}
                                value={field.value ?? ""}
                                className="min-h-10"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Si todavía no existe abono, el cliente se creará con la suscripción inicial y sin pagos asociados.
                  </p>
                )}
              </div>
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