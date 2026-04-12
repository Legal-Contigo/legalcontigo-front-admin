"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { Calculator, FileText, Loader2 } from "lucide-react";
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
import { useAccountsList } from "@/shared/hooks/use-accounts";
import { useClients } from "@/shared/hooks/use-clients";
import {
  useCalculateInvoice,
  useCreateInvoice,
} from "@/shared/hooks/use-invoices";
import { usePaymentMethodsList } from "@/shared/hooks/use-payment-methods";
import { usePaymentsList } from "@/shared/hooks/use-payment-records";
import { useServicesList } from "@/shared/hooks/use-services";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import type { CalculateInvoiceResponse, CreateInvoiceRequest } from "@/shared/lib/api/types";

import {
  formatInvoiceCurrency,
  invoiceFormSchema,
  parseInvoiceFormDate,
  type InvoiceFormValues,
} from "./invoice-create-schema";
import {
  InvoiceCalculatePreview,
  InvoiceItemsSection,
  InvoicePaymentsSection,
  InvoiceTaxesSection,
} from "./invoice-create-sections";

export function CreateInvoicePage() {
  const router = useRouter();
  const createMutation = useCreateInvoice();
  const calculateMutation = useCalculateInvoice();
  const [calcResult, setCalcResult] = React.useState<CalculateInvoiceResponse["data"] | null>(null);
  const [paymentSearch, setPaymentSearch] = React.useState("");
  const debouncedPaymentSearch = useDebouncedValue(paymentSearch, 300);

  const { data: servicesData } = useServicesList({ per_page: 100 });
  const { data: clientsData } = useClients({ per_page: 100 });
  const { data: accountsData } = useAccountsList({ per_page: 100 });
  const { data: paymentMethodsData } = usePaymentMethodsList({ per_page: 100 });
  const { data: paymentsData, isLoading: isPaymentsLoading } = usePaymentsList({
    per_page: 10,
    search: debouncedPaymentSearch.trim() || undefined,
  });

  const services = Array.isArray(servicesData) ? servicesData : servicesData?.data ?? [];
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
  const accounts = React.useMemo(() => {
    const raw = Array.isArray(accountsData) ? accountsData : accountsData?.data ?? [];
    return raw.map((account) => ({
      id: account.id,
      name: account.name,
      nro_account: account.nro_account,
    }));
  }, [accountsData]);
  const paymentMethods = React.useMemo(() => {
    const raw = Array.isArray(paymentMethodsData)
      ? paymentMethodsData
      : paymentMethodsData?.data ?? [];

    if (raw.length > 0) {
      return raw.map((method) => ({
        id: method.id,
        name: method.name,
        has_igtf: method.has_igtf,
      }));
    }

    return [
      { id: 1, name: "PAGOMOVIL", has_igtf: false },
      { id: 2, name: "TRANSFERENCIA", has_igtf: false },
      { id: 3, name: "ZELLE", has_igtf: true },
      { id: 4, name: "EFECTIVO", has_igtf: false },
    ];
  }, [paymentMethodsData]);
  const existingPayments = React.useMemo(() => {
    const raw = Array.isArray(paymentsData) ? paymentsData : paymentsData?.data ?? [];
    return raw.map((payment) => ({
      id: payment.id,
      reference: payment.reference,
      date_payment: payment.date_payment,
      amount: Number(payment.amount) || 0,
      account: payment.account,
      payment_method: payment.payment_method,
      description: payment.description,
    }));
  }, [paymentsData]);

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      client_id: undefined,
      dollar: 0,
      dollar_date: new Date().toISOString().split("T")[0],
      items: [{ service_id: undefined as unknown as number, quantity: 1, exempt: 0, total: 0 }],
      taxes: [
        { tax_id: 1, enabled: false, percentage: 16 },
        { tax_id: 2, enabled: false, percentage: 2 },
        { tax_id: 3, enabled: false, percentage: 3 },
      ],
      payments: [{ source: "existing", payment_id: undefined, account_id: undefined, payment_method_id: undefined, amount: 0, reference: "" }],
    },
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
    const values = form.getValues();
    const enabledTaxes = values.taxes
      .filter((tax) => tax.enabled)
      .map((tax) => ({
        tax_id: tax.tax_id,
        ...(tax.percentage ? { percentage: tax.percentage } : {}),
      }));
    const payments = values.payments
      .filter((payment) => payment.amount > 0)
      .map((payment) => ({
        ...(payment.payment_id ? { payment_id: payment.payment_id } : {}),
        ...(payment.account_id ? { account_id: payment.account_id } : {}),
        ...(payment.payment_method_id ? { payment_method_id: payment.payment_method_id } : {}),
        amount: payment.amount,
        ...(payment.reference ? { reference: payment.reference } : {}),
      }));

    calculateMutation.mutate(
      {
        dollar: values.dollar,
        items: values.items.map((item) => ({ total: item.total, exempt: item.exempt })),
        taxes: enabledTaxes.length > 0 ? enabledTaxes : undefined,
        payments: payments.length > 0 ? payments : undefined,
      },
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

    const payments = values.payments
      .filter((payment) => payment.amount > 0)
      .map((payment) => {
        const calcPayment = calcResult.payments.find(
          (item) =>
            (payment.payment_id ? item.payment_id === payment.payment_id : false) ||
            (!payment.payment_id && item.payment_method_id === payment.payment_method_id),
        );

        return {
          ...(payment.payment_id ? { payment_id: payment.payment_id } : {}),
          ...(payment.account_id ? { account_id: payment.account_id } : {}),
          ...(payment.payment_method_id ? { payment_method_id: payment.payment_method_id } : {}),
          amount: payment.amount,
          reference: payment.reference ?? "",
          igtf: calcPayment?.igtf ?? 0,
        };
      });

    const taxes = values.taxes.filter((tax) => tax.enabled);

    const payload: CreateInvoiceRequest = {
      client_id: values.client_id,
      sub_total: calcResult.sub_total,
      exempt_amount: calcResult.exempt_amount,
      base_amount: calcResult.base_amount,
      total: calcResult.total,
      total_to_pay: calcResult.total_to_pay,
      dollar: values.dollar,
      dollar_date: values.dollar_date,
      items: values.items.map((item) => ({
        service_id: item.service_id,
        quantity: item.quantity,
        exempt: item.exempt,
        total: item.total,
      })),
      payments,
      taxes:
        taxes.length > 0
          ? calcResult.taxes.map((tax) => ({
              tax_id: tax.tax_id,
              percentage: tax.percentage,
              base_amount: calcResult.base_amount,
              amount: tax.amount,
            }))
          : undefined,
    };

    createMutation.mutate(payload, {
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
          description="Alta completa con estructura por zonas: datos principales, detalle de items y resumen financiero."
          backHref="/admin/finance/invoices"
          backLabel="Volver a facturas"
          icon={FileText}
          layoutClassName="xl:grid-cols-[minmax(0,1fr)_400px]"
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

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Pagos</CardTitle>
                  <CardDescription>
                    Puede registrar pagos manuales dentro de la factura o asociar pagos ya existentes.
                  </CardDescription>
                </CardHeader>
                <CardContent>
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
                  />
                </CardContent>
              </Card>
            </div>
          }
        >
          <Card>
            <CardHeader>
              <CardTitle>Datos principales</CardTitle>
              <CardDescription>
                Zona principal del formulario, separada del resumen lateral para que el flujo escale mejor que en un modal.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <FormField
                  control={form.control}
                  name="client_id"
                  render={({ field }) => (
                    <FormItem className="min-w-0">
                      <FormLabel>Cliente *</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(Number(value))}
                        value={field.value?.toString() ?? ""}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full min-w-0">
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
                  name="dollar"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tasa USD *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="36.50"
                          value={field.value || ""}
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
                      <FormLabel>Fecha tasa *</FormLabel>
                      <FormControl>
                        <DatePicker
                          value={parseInvoiceFormDate(field.value)}
                          onChange={(date) =>
                            field.onChange(date ? format(date, "yyyy-MM-dd") : "")
                          }
                          placeholder="Seleccionar fecha"
                          className="h-9"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Separator />

              <InvoiceItemsSection
                fields={itemsField.fields}
                append={itemsField.append}
                remove={itemsField.remove}
                control={form.control}
                services={services}
              />

              <Separator />

              <InvoiceTaxesSection control={form.control} />
            </CardContent>
          </Card>
        </AdminFormPageShell>
      </form>
    </Form>
  );
}