"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { ClipboardList, Loader2 } from "lucide-react";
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
import { Form } from "@/shared/components/ui/form";
import { Separator } from "@/shared/components/ui/separator";
import { useCreateEstimate } from "@/shared/hooks/use-estimates";
import { EstimateItemsSection } from "./estimate-items-section";
import { EstimatePrimaryFields } from "./estimate-primary-fields";
import {
  buildCreateEstimatePayload,
  estimateFormSchema,
  formatEstimateCurrency,
  getDefaultEstimateFormValues,
  type EstimateFormValues,
} from "./estimate-form-schema";
import { useEstimateFormOptions } from "./use-estimate-form-options";

export function CreateEstimatePage() {
  const router = useRouter();
  const createMutation = useCreateEstimate();
  const { lawyers, clients, subjects, cases, services } = useEstimateFormOptions();

  const form = useForm<EstimateFormValues>({
    resolver: zodResolver(estimateFormSchema),
    defaultValues: getDefaultEstimateFormValues(),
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
    createMutation.mutate(buildCreateEstimatePayload(values), {
      onSuccess: () => {
        toast.success("Presupuesto creado exitosamente");
        router.push("/admin/finance/estimates");
      },
      onError: (error) => {
        handleFormSubmitError(error, form, {
          defaultMessage: "Error al crear el presupuesto",
        });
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
                    <span className="max-w-45 truncate text-right font-medium">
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
              <EstimatePrimaryFields
                control={form.control}
                lawyers={lawyers}
                clients={clients}
                subjects={subjects}
                cases={cases}
              />

              <Separator />

              <EstimateItemsSection
                fields={itemsField.fields}
                append={itemsField.append}
                remove={itemsField.remove}
                control={form.control}
                services={services}
                setValue={form.setValue}
              />
            </CardContent>
          </Card>
        </AdminFormPageShell>
      </form>
    </Form>
  );
}