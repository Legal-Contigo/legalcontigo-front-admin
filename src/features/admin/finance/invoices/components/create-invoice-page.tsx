"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { Calculator, FileText, Loader2, Plus } from "lucide-react";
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
import { Form } from "@/shared/components/ui/form";
import { Separator } from "@/shared/components/ui/separator";
import {
  useCalculateInvoice,
  useCreateInvoice,
} from "@/shared/hooks/use-invoices";

import {
  buildCreateInvoicePayload,
  buildInvoiceCalculatePayload,
  createInvoicePaymentDefault,
  formatInvoiceCurrency,
  getDefaultInvoiceFormValues,
  invoiceFormSchema,
  type InvoiceFormValues,
} from "./invoice-create-schema";
import {
  InvoiceCalculatePreview,
  InvoiceItemsSection,
  InvoicePaymentsSection,
  InvoiceTaxesSection,
} from "./invoice-create-sections";
import { InvoicePrimaryFields } from "./invoice-form-fields";
import { useInvoiceFormOptions } from "./use-invoice-form-options";

export function CreateInvoicePage() {
  const router = useRouter();
  const createMutation = useCreateInvoice();
  const calculateMutation = useCalculateInvoice();
  const [calcResult, setCalcResult] = React.useState<ReturnType<typeof useCalculateInvoice>["data"] extends never ? never : import("@/shared/lib/api/types").CalculateInvoiceResponse["data"] | null>(null);
  const {
    services,
    clients,
    accounts,
    paymentMethods,
    existingPayments,
    paymentSearch,
    setPaymentSearch,
    isPaymentsLoading,
  } = useInvoiceFormOptions();

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: getDefaultInvoiceFormValues(),
  });

  const itemsField = useFieldArray({ control: form.control, name: "items" });
  const paymentsField = useFieldArray({ control: form.control, name: "payments" });

  const watchedItems = useWatch({ control: form.control, name: "items" }) ?? [];
  const watchedPayments = useWatch({ control: form.control, name: "payments" }) ?? [];
  const watchedClientId = useWatch({ control: form.control, name: "client_id" });

  const itemsCount = watchedItems.length;
  const paymentsCount = watchedPayments.filter((payment) => payment.amount > 0).length;
  const itemsDraftTotal = watchedItems.reduce((sum, item) => sum + (item.total || 0), 0);
  const selectedClient = clients.find((client) => Number(client.id) === watchedClientId);

  function handleCalculate() {
    calculateMutation.mutate(
      buildInvoiceCalculatePayload(form.getValues()),
      {
        onSuccess: (response) => setCalcResult(response.data),
        onError: (error) => {
          toast.error(
            error instanceof Error ? error.message : "Error al calcular la factura",
          );
        },
      },
    );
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
        toast.error(
          error instanceof Error ? error.message : "Error al crear la factura",
        );
      },
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <AdminFormPageShell
          title="Nueva Factura"
          description="Alta completa con estructura por zonas: datos base, items, pagos y resumen financiero."
          backHref="/admin/finance/invoices"
          backLabel="Volver a facturas"
          icon={FileText}
          layoutClassName="xl:grid-cols-[minmax(0,1fr)_360px]"
          aside={
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Resumen y acciones</CardTitle>
                  <CardDescription>
                    Revise el borrador, calcule los totales y luego confirme la creación.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="space-y-2 rounded-lg border border-border/60 bg-muted/30 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Cliente</span>
                      <span className="max-w-45 truncate text-right font-medium">
                        {selectedClient?.name ?? "Sin seleccionar"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Items</span>
                      <span className="font-medium">{itemsCount}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Pagos cargados</span>
                      <span className="font-medium">{paymentsCount}</span>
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
            </div>
          }
        >
          <div className="grid gap-6 xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] xl:items-start">
            <div className="min-w-0 space-y-6">
              <Card className="min-w-0">
                <CardHeader>
                  <CardTitle>Datos principales</CardTitle>
                  <CardDescription>
                    Base de la factura: cliente, tasa de referencia e impuestos aplicables.
                  </CardDescription>
                </CardHeader>
                <CardContent className="min-w-0 space-y-6">
                  <InvoicePrimaryFields control={form.control} clients={clients} />

                  <Separator />

                  <InvoiceTaxesSection control={form.control} />
                </CardContent>
              </Card>

              <Card className="min-w-0">
                <CardHeader className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <CardTitle>Pagos</CardTitle>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => paymentsField.append(createInvoicePaymentDefault("existing"))}
                      >
                        <Plus className="mr-1 h-3 w-3" />
                        Pago Existente
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => paymentsField.append(createInvoicePaymentDefault("manual"))}
                      >
                        <Plus className="mr-1 h-3 w-3" />
                        Pago Manual
                      </Button>
                    </div>
                  </div>
                  <CardDescription>
                    Asocie pagos existentes o registre pagos manuales.
                  </CardDescription>
                </CardHeader>
                <CardContent className="min-w-0">
                  <InvoicePaymentsSection
                    fields={paymentsField.fields}
                    payments={watchedPayments}
                    append={paymentsField.append}
                    remove={paymentsField.remove}
                    control={form.control}
                    setValue={form.setValue}
                    accounts={accounts}
                    paymentMethods={paymentMethods}
                    existingPayments={existingPayments}
                    paymentSearch={paymentSearch}
                    onPaymentSearchChange={setPaymentSearch}
                    isPaymentsLoading={isPaymentsLoading}
                    heading={null}
                    showActions={false}
                  />
                </CardContent>
              </Card>
            </div>

              <Card className="min-w-0 min-h-76.25">
                <CardHeader className="space-y-3">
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
                        total: 0,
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