"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { format, parseISO } from "date-fns";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { ClipboardList, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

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
import { Separator } from "@/shared/components/ui/separator";
import { Textarea } from "@/shared/components/ui/textarea";
import { useApiLawyerOptions } from "@/shared/hooks/use-api-lawyer-options";
import { useCasesList } from "@/shared/hooks/use-cases";
import { useClients } from "@/shared/hooks/use-clients";
import { useCreateEstimate } from "@/shared/hooks/use-estimates";
import { useServicesList } from "@/shared/hooks/use-services";
import { useSubjectsList } from "@/shared/hooks/use-subjects";
import type { CreateEstimateRequest } from "@/shared/lib/api/types";

const estimateItemSchema = z.object({
  service_id: z.number().optional(),
  service_name: z.string().optional(),
  quantity: z.number().min(0.01, "Cantidad requerida"),
  amount: z.number().min(0, "Monto requerido"),
  description: z.string().optional(),
});

const estimateFormSchema = z.object({
  lawyer_id: z.number({ message: "Abogado requerido" }),
  client_id: z.number({ message: "Cliente requerido" }),
  subject_id: z.number({ message: "Materia requerida" }),
  currency: z.number().min(0.01, "Tasa requerida"),
  currency_date: z.string().min(1, "Fecha de tasa requerida"),
  come_from_case: z.number({ message: "Caso origen requerido" }),
  description: z.string().optional(),
  items: z.array(estimateItemSchema).min(1, "Al menos un item requerido"),
});

type EstimateFormValues = z.infer<typeof estimateFormSchema>;

function parseEstimateFormDate(value?: string | null) {
  if (!value) return undefined;
  const parsedDate = parseISO(value);
  return Number.isNaN(parsedDate.getTime()) ? undefined : parsedDate;
}

function formatEstimateCurrency(value: number) {
  return new Intl.NumberFormat("es-VE", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

export function CreateEstimatePage() {
  const router = useRouter();
  const createMutation = useCreateEstimate();
  const { lawyers: lawyerOptions } = useApiLawyerOptions();
  const { data: clientsData } = useClients({ per_page: 100 });
  const { data: subjectsData } = useSubjectsList({ remove_pagination: 1 });
  const { data: casesData } = useCasesList({ per_page: 100 });
  const { data: servicesData } = useServicesList({ per_page: 100 });

  const lawyers = React.useMemo(
    () => lawyerOptions.map((lawyer) => ({ id: lawyer.id, name: lawyer.name })),
    [lawyerOptions],
  );
  const clients = React.useMemo(() => {
    const raw = Array.isArray(clientsData) ? clientsData : clientsData?.data ?? [];
    return raw.map((client) => ({
      id: client.id,
      name:
        client.name ??
        [client.name, client.second_name, client.last_name, client.second_last_name]
          .filter(Boolean)
          .join(" "),
    }));
  }, [clientsData]);
  const subjects = Array.isArray(subjectsData) ? subjectsData : subjectsData?.data ?? [];
  const cases = React.useMemo(() => {
    const raw = Array.isArray(casesData) ? casesData : casesData?.data ?? [];
    return raw.filter((item) => item.code != null).map((item) => ({ id: item.id, code: item.code as string }));
  }, [casesData]);
  const services = Array.isArray(servicesData) ? servicesData : servicesData?.data ?? [];

  const form = useForm<EstimateFormValues>({
    resolver: zodResolver(estimateFormSchema),
    defaultValues: {
      lawyer_id: undefined,
      client_id: undefined,
      subject_id: undefined,
      currency: 0,
      currency_date: new Date().toISOString().split("T")[0],
      come_from_case: undefined,
      description: "",
      items: [{ service_id: undefined, service_name: "", quantity: 1, amount: 0, description: "" }],
    },
  });

  const itemsField = useFieldArray({ control: form.control, name: "items" });
  const watchedItems = useWatch({ control: form.control, name: "items" }) ?? [];
  const watchedCase = useWatch({ control: form.control, name: "come_from_case" });
  const watchedClient = useWatch({ control: form.control, name: "client_id" });

  const estimatedTotal = watchedItems.reduce(
    (sum, item) => sum + (item.quantity || 0) * (item.amount || 0),
    0,
  );
  const selectedCase = cases.find((item) => item.id === watchedCase);
  const selectedClient = clients.find((item) => item.id === watchedClient);

  function handleSubmit(values: EstimateFormValues) {
    const payload: CreateEstimateRequest = {
      lawyer_id: values.lawyer_id,
      client_id: values.client_id,
      subject_id: values.subject_id,
      currency: values.currency,
      currency_date: values.currency_date,
      come_from_case: values.come_from_case,
      description: values.description ?? null,
      items: values.items.map((item) => ({
        service_id: item.service_id ?? null,
        service_name: item.service_name,
        quantity: item.quantity,
        amount: item.amount,
        description: item.description ?? null,
      })),
    };

    createMutation.mutate(payload, {
      onSuccess: () => {
        toast.success("Presupuesto creado exitosamente");
        router.push("/admin/finance/estimates");
      },
      onError: (error) => {
        toast.error(
          error instanceof Error ? error.message : "Error al crear el presupuesto",
        );
      },
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <AdminFormPageShell
          title="Nuevo Presupuesto"
          description="Página de alta simplificada, con el mismo patrón por zonas de Facturas pero reducida al flujo esencial."
          backHref="/admin/finance/estimates"
          backLabel="Volver a presupuestos"
          icon={ClipboardList}
          aside={
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Resumen</CardTitle>
                <CardDescription>
                  Esta versión mantiene la separación entre captura y resumen, pero con menos capas que Facturas.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="space-y-2 rounded-lg border border-border/60 bg-muted/30 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Cliente</span>
                    <span className="max-w-[180px] truncate text-right font-medium">
                      {selectedClient?.name ?? "Sin seleccionar"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Caso</span>
                    <span className="font-medium">{selectedCase?.code ?? "Sin seleccionar"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Items</span>
                    <span className="font-medium">{watchedItems.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Total estimado</span>
                    <span className="font-semibold">{formatEstimateCurrency(estimatedTotal)}</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="justify-end gap-2 border-t">
                <Button asChild type="button" variant="outline">
                  <Link href="/admin/finance/estimates">Cancelar</Link>
                </Button>
                <Button
                  type="submit"
                  className="bg-petroleo hover:bg-petroleo/90"
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  Crear Presupuesto
                </Button>
              </CardFooter>
            </Card>
          }
        >
          <Card>
            <CardHeader>
              <CardTitle>Datos del presupuesto</CardTitle>
              <CardDescription>
                Capture la relación caso-cliente-abogado y agregue los servicios presupuestados.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <FormField
                  control={form.control}
                  name="lawyer_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Abogado *</FormLabel>
                      <Select onValueChange={(value) => field.onChange(Number(value))} value={field.value?.toString() ?? ""}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {lawyers.map((lawyer) => (
                            <SelectItem key={lawyer.id} value={String(lawyer.id)}>
                              {lawyer.name}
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
                  name="client_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cliente *</FormLabel>
                      <Select onValueChange={(value) => field.onChange(Number(value))} value={field.value?.toString() ?? ""}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {clients.map((client) => (
                            <SelectItem key={client.id} value={String(client.id)}>
                              {client.name}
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
                  name="come_from_case"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Caso origen *</FormLabel>
                      <Select onValueChange={(value) => field.onChange(Number(value))} value={field.value?.toString() ?? ""}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {cases.map((item) => (
                            <SelectItem key={item.id} value={String(item.id)}>
                              {item.code}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <FormField
                  control={form.control}
                  name="subject_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Materia *</FormLabel>
                      <Select onValueChange={(value) => field.onChange(Number(value))} value={field.value?.toString() ?? ""}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {subjects.map((subject) => (
                            <SelectItem key={subject.id} value={String(subject.id)}>
                              {subject.name}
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
                  name="currency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tasa *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="36.50"
                          value={field.value || ""}
                          onChange={(event) => field.onChange(event.target.value ? Number(event.target.value) : 0)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="currency_date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fecha tasa *</FormLabel>
                      <FormControl>
                        <DatePicker
                          value={parseEstimateFormDate(field.value)}
                          onChange={(date) => field.onChange(date ? format(date, "yyyy-MM-dd") : "")}
                          placeholder="Seleccionar fecha"
                          className="h-9"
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
                        placeholder="Descripción del presupuesto..."
                        rows={3}
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Separator />

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">Items y servicios</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      itemsField.append({
                        service_id: undefined,
                        service_name: "",
                        quantity: 1,
                        amount: 0,
                        description: "",
                      })
                    }
                  >
                    <Plus className="mr-1 h-3 w-3" />
                    Item
                  </Button>
                </div>

                {itemsField.fields.map((field, index) => (
                  <div key={field.id} className="grid grid-cols-1 gap-3 rounded-lg border border-border/60 p-3 lg:grid-cols-12 lg:items-end">
                    <div className="min-w-0 lg:col-span-4">
                      <FormField
                        control={form.control}
                        name={`items.${index}.service_id`}
                        render={({ field: currentField }) => (
                          <FormItem>
                            <FormLabel className="text-xs">Servicio</FormLabel>
                            <Select
                              onValueChange={(value) => {
                                const numericValue = value ? Number(value) : undefined;
                                currentField.onChange(numericValue);
                                const match = services.find((service) => service.id === numericValue);
                                form.setValue(`items.${index}.service_name`, match?.name ?? "");
                              }}
                              value={currentField.value?.toString() ?? ""}
                            >
                              <FormControl>
                                <SelectTrigger className="text-xs">
                                  <SelectValue placeholder="Seleccionar..." />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {services.map((service) => (
                                  <SelectItem key={service.id} value={String(service.id)}>
                                    {service.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="lg:col-span-2">
                      <FormField
                        control={form.control}
                        name={`items.${index}.quantity`}
                        render={({ field: currentField }) => (
                          <FormItem>
                            <FormLabel className="text-xs">Cantidad</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                className="text-xs"
                                value={currentField.value || ""}
                                onChange={(event) => currentField.onChange(event.target.value ? Number(event.target.value) : 0)}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="lg:col-span-3">
                      <FormField
                        control={form.control}
                        name={`items.${index}.amount`}
                        render={({ field: currentField }) => (
                          <FormItem>
                            <FormLabel className="text-xs">Monto</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                step="0.01"
                                className="text-xs"
                                value={currentField.value || ""}
                                onChange={(event) => currentField.onChange(event.target.value ? Number(event.target.value) : 0)}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="lg:col-span-2">
                      <FormField
                        control={form.control}
                        name={`items.${index}.description`}
                        render={({ field: currentField }) => (
                          <FormItem>
                            <FormLabel className="text-xs">Desc.</FormLabel>
                            <FormControl>
                              <Input
                                className="text-xs"
                                placeholder="Opcional"
                                {...currentField}
                                value={currentField.value ?? ""}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="flex justify-end lg:col-span-1 lg:justify-center">
                      {itemsField.fields.length > 1 ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => itemsField.remove(index)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </AdminFormPageShell>
      </form>
    </Form>
  );
}