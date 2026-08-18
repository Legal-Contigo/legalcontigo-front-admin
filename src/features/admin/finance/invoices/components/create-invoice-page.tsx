"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { Calculator, FileText, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { handleFormSubmitError, handleActionError } from "@/shared/lib/forms";
import type { CalculateInvoiceResponse } from "@/shared/lib/api/types";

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
import {
  useCalculateInvoice,
  useCreateInvoice,
} from "@/shared/hooks/use-invoices";

import {
  buildCreateInvoicePayload,
  buildInvoiceCalculatePayload,
  formatInvoiceCurrency,
  getDefaultInvoiceFormValues,
  invoiceFormSchema,
  type InvoiceFormValues,
} from "./invoice-create-schema";
import {
  InvoiceCalculatePreview,
  InvoiceItemsSection,
  InvoiceTaxesSection,
} from "./invoice-create-sections";
import { InvoicePrimaryFields } from "./invoice-form-fields";
import { useInvoiceFormOptions } from "./use-invoice-form-options";

export function CreateInvoicePage() {
  const router = useRouter();
  const createMutation = useCreateInvoice();
  const calculateMutation = useCalculateInvoice();
  const [calcResult, setCalcResult] = React.useState<CalculateInvoiceResponse["data"] | null>(null);
  const {
    services,
    clients,
    clientLabelsById,
    clientSearch,
    setClientSearch,
    isClientsLoading,
  } = useInvoiceFormOptions();

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: getDefaultInvoiceFormValues(),
  });

  const itemsField = useFieldArray({ control: form.control, name: "items" });

  const watchedItems = useWatch({ control: form.control, name: "items" }) ?? [];
  const watchedClientId = useWatch({ control: form.control, name: "client_id" });

  const itemsCount = watchedItems.length;
  const itemsDraftTotal = watchedItems.reduce((sum, item) => sum + (item.amount || 0), 0);
  const selectedClientName = watchedClientId
    ? clientLabelsById[String(watchedClientId)]
    : undefined;

  function handleCalculate() {
    calculateMutation.mutate(buildInvoiceCalculatePayload(form.getValues()), {
      onSuccess: (response) => setCalcResult(response.data),
      onError: (error) => {
        handleActionError(error, "Error al calcular la factura");
      },
    });
  }

  function handleSubmit(values: InvoiceFormValues) {
    if (!calcResult) {
      toast.error("Calcule primero la factura antes de guardarla");
      return;
    }

    createMutation.mutate(buildCreateInvoicePayload(values, calcResult), {
      onSuccess: () => {
        toast.success("Factura creada exitosamente");
        router.push("/admin/finance/invoices");
      },
      onError: (error) => {
        handleFormSubmitError(error, form, {
          defaultMessage: "Error al crear la factura",
        });
      },
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <AdminFormPageShell
          title="Nueva Factura"
          description="Alta de factura con datos base, items, impuestos y resumen financiero. El cobro se registra luego desde el detalle."
          backHref="/admin/finance/invoices"
          backLabel="Volver a facturas"
          icon={FileText}
          layoutClassName="xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] xl:items-start"
          aside={
            <Card>
              <CardHeader>
                <CardTitle className="text-bas">Resumen y acciones</CardTitle>
                <CardDescription>
                  Revise el borrador, calcule los totales y luego confirme la creación.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="space-y-2 rounded-lg border border-border/60 bg-muted/30 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Cliente</span>
                    <span className="max-w-45 truncate text-right font-medium">
                      {selectedClientName ?? "Sin seleccionar"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Items</span>
                    <span className="font-medium">{itemsCount}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Total borrador</span>
                    <span className="font-semibold">{formatInvoiceCurrency(itemsDraftTotal)}</span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={handleCalculate}
                  disabled={calculateMutation.isPending}
                >
                  {calculateMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Calculator className="mr-2 h-4 w-4" />
                  )}
                  Calcular Totales
                </Button>

                {calcResult ? <InvoiceCalculatePreview result={calcResult} /> : null}
              </CardContent>
              <CardFooter className="justify-end gap-2 border-t">
                <Button asChild type="button" variant="outline">
                  <Link href="/admin/finance/invoices">Cancelar</Link>
                </Button>
                <Button
                  type="submit"
                  className="bg-petroleo hover:bg-petroleo/90"
                  disabled={createMutation.isPending || !calcResult}
                >
                  {createMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  Crear Factura
                </Button>
              </CardFooter>
            </Card>
          }
        >
          <div className="space-y-4">
            <Card className="min-w-0">
              <CardHeader>
                <CardTitle>Datos principales</CardTitle>
                <CardDescription>
                  Base de la factura: cliente, tasa de referencia e impuestos aplicables.
                </CardDescription>
              </CardHeader>
              <CardContent className="min-w-0 space-y-4">
                <InvoicePrimaryFields
                  control={form.control}
                  clients={clients}
                  clientLabelsById={clientLabelsById}
                  clientSearch={clientSearch}
                  onClientSearchChange={setClientSearch}
                  isClientsLoading={isClientsLoading}
                />

                <Separator />

                <InvoiceTaxesSection control={form.control} />
              </CardContent>
            </Card>

            <Card className="min-w-0 min-h-76.25">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <CardTitle>Items y servicios</CardTitle>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="shrink-0"
                    onClick={() =>
                      itemsField.append({
                        service_id: undefined as unknown as number,
                        quantity: 1,
                        exempt: 0,
                        amount: 0,
                      })
                    }
                  >
                    <Plus className="mr-1 h-3 w-3" />
                    Item
                  </Button>
                </div>
                <CardDescription>
                  Detalle de conceptos facturados. Agregue tantas líneas como necesite antes de calcular.
                </CardDescription>
              </CardHeader>
              <CardContent className="min-w-0">
                <InvoiceItemsSection
                  fields={itemsField.fields}
                  append={itemsField.append}
                  remove={itemsField.remove}
                  control={form.control}
                  services={services}
                  heading={null}
                  showAddButton={false}
                />
              </CardContent>
            </Card>
          </div>
        </AdminFormPageShell>
      </form>
    </Form>
  );
}