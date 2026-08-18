"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { Calculator, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { handleFormSubmitError, handleActionError } from "@/shared/lib/forms";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Form } from "@/shared/components/ui/form";
import { Separator } from "@/shared/components/ui/separator";
import { useAddInvoicePayment, useCalculateInvoice } from "@/shared/hooks/use-invoices";
import { useInvoiceFormOptions } from "./use-invoice-form-options";
import type {
  AddInvoicePaymentRequest,
  ApiInvoiceDetail,
  CalculateInvoiceRequest,
  CalculateInvoiceResponse,
} from "@/shared/lib/api/types";
import {
  formatInvoiceCurrency,
  getDefaultInvoicePaymentsFormValues,
  invoicePaymentsFormSchema,
  type InvoicePaymentsFormValues,
} from "./invoice-create-schema";
import {
  InvoiceCalculatePreview,
  InvoicePaymentsSection,
} from "./invoice-create-sections";

interface InvoicePaymentDialogProps {
  invoice: ApiInvoiceDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  remainingAmount: number;
}

function toNumber(value: string | number | null | undefined) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  if (typeof value === "string") {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

function buildInvoicePaymentCalculatePayload(
  invoice: ApiInvoiceDetail,
  values: InvoicePaymentsFormValues,
): CalculateInvoiceRequest {
  const payments = values.payments
    .filter((payment) => payment.amount > 0)
    .map((payment) => ({
      ...(payment.payment_id ? { payment_id: payment.payment_id } : {}),
      ...(payment.account_id ? { account_id: payment.account_id } : {}),
      ...(payment.payment_method_id ? { payment_method_id: payment.payment_method_id } : {}),
      amount: payment.amount,
      ...(payment.reference ? { reference: payment.reference } : {}),
    }));

  return {
    dollar: toNumber(invoice.dollar),
    items: invoice.items.map((item) => ({
      total: toNumber(item.total),
      exempt: toNumber(item.exempt),
    })),
    taxes:
      invoice.taxes.length > 0
        ? invoice.taxes.map((tax) => ({
            tax_id: tax.id,
            percentage: toNumber(tax.percentage),
          }))
        : undefined,
    payments: payments.length > 0 ? payments : undefined,
  };
}

function buildInvoicePaymentPayload(
  values: InvoicePaymentsFormValues,
  calcResult: CalculateInvoiceResponse["data"],
): AddInvoicePaymentRequest {
  const positivePayments = values.payments.filter((payment) => payment.amount > 0);

  return {
    payments: positivePayments.map((payment, index) => ({
      ...(payment.payment_id ? { payment_id: payment.payment_id } : {}),
      ...(payment.account_id ? { account_id: payment.account_id } : {}),
      ...(payment.payment_method_id ? { payment_method_id: payment.payment_method_id } : {}),
      amount: payment.amount,
      ...(payment.reference ? { reference: payment.reference } : {}),
      igtf: calcResult.payments?.[index]?.igtf ?? 0,
    })),
  };
}

export function InvoicePaymentDialog({
  invoice,
  open,
  onOpenChange,
  remainingAmount,
}: InvoicePaymentDialogProps) {
  const addPaymentMutation = useAddInvoicePayment();
  const calculateMutation = useCalculateInvoice();
  const [calcResult, setCalcResult] = React.useState<CalculateInvoiceResponse["data"] | null>(null);
  const {
    accounts,
    paymentMethods,
    existingPayments,
    paymentSearch,
    setPaymentSearch,
    isPaymentsLoading,
  } = useInvoiceFormOptions();

  const form = useForm<InvoicePaymentsFormValues>({
    resolver: zodResolver(invoicePaymentsFormSchema),
    defaultValues: getDefaultInvoicePaymentsFormValues("manual"),
  });

  const paymentsField = useFieldArray({ control: form.control, name: "payments" });
  const watchedPayments = useWatch({ control: form.control, name: "payments" });
  const payments = React.useMemo(() => watchedPayments ?? [], [watchedPayments]);
  const paymentsChangeKey = React.useMemo(
    () =>
      payments
        .map((payment) => [payment.source, payment.payment_id, payment.account_id, payment.payment_method_id, payment.amount, payment.reference ?? ""].join("-"))
        .join("|"),
    [payments],
  );
  const paymentsTotal = payments.reduce((sum, payment) => sum + (payment.amount || 0), 0);
  const projectedRemaining = Math.max(remainingAmount - paymentsTotal, 0);

  React.useEffect(() => {
    if (!open) {
      form.reset(getDefaultInvoicePaymentsFormValues("manual"));
      setCalcResult(null);
      setPaymentSearch("");
    }
  }, [form, open, setPaymentSearch]);

  React.useEffect(() => {
    setCalcResult(null);
  }, [paymentsChangeKey]);

  function hasPositivePayment(values: InvoicePaymentsFormValues) {
    return values.payments.some((payment) => payment.amount > 0);
  }

  function handleCalculate() {
    const values = form.getValues();

    if (!hasPositivePayment(values)) {
      toast.error("Agregue al menos un pago con monto mayor a 0");
      return;
    }

    calculateMutation.mutate(buildInvoicePaymentCalculatePayload(invoice, values), {
      onSuccess: (response) => setCalcResult(response.data),
      onError: (error) => {
        handleActionError(error, "Error al calcular el cobro");
      },
    });
  }

  function handleSubmit(values: InvoicePaymentsFormValues) {
    if (!hasPositivePayment(values)) {
      toast.error("Agregue al menos un pago con monto mayor a 0");
      return;
    }

    if (!calcResult) {
      toast.error("Calcule el cobro antes de confirmar");
      return;
    }

    addPaymentMutation.mutate(
      {
        id: invoice.id,
        data: buildInvoicePaymentPayload(values, calcResult),
      },
      {
        onSuccess: () => {
          toast.success("Cobro registrado exitosamente");
          onOpenChange(false);
        },
        onError: (error) => {
          handleFormSubmitError(error, form, {
            defaultMessage: "Error al registrar el cobro",
          });
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="5xl" className="w-[calc(100vw-2rem)] max-h-[90vh] overflow-hidden p-0">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle>Cobrar Factura</DialogTitle>
          <DialogDescription>
            Registre uno o varios pagos para la factura. El cálculo previo confirma IGTF y proyección del cobro antes de guardar.
          </DialogDescription>
        </DialogHeader>
        <Separator />
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="flex max-h-[calc(90vh-4rem)] flex-col overflow-hidden">
            <div className="grid flex-1 gap-4 overflow-y-auto px-6 py-4 xl:grid-cols-[minmax(0,1fr)_320px]">
              <Card className="min-w-0">
                <CardHeader>
                  <CardTitle>Pagos a registrar</CardTitle>
                  <CardDescription>
                    Puede asociar pagos existentes o crear pagos manuales vinculados a esta factura.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <InvoicePaymentsSection
                    fields={paymentsField.fields}
                    payments={payments}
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

              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Resumen del cobro</CardTitle>
                    <CardDescription>
                      Compare el saldo actual con el borrador antes de confirmar el pago.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div className="space-y-2 rounded-lg border border-border/60 bg-muted/30 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Saldo actual</span>
                        <span className="font-semibold">{formatInvoiceCurrency(remainingAmount)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Pagos del borrador</span>
                        <span className="font-medium">{formatInvoiceCurrency(paymentsTotal)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Saldo proyectado</span>
                        <span className="font-medium">{formatInvoiceCurrency(projectedRemaining)}</span>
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
                      Calcular Cobro
                    </Button>

                    {calcResult ? <InvoiceCalculatePreview result={calcResult} /> : null}
                  </CardContent>
                </Card>
              </div>
            </div>

            <Separator />
            <DialogFooter className="px-6 py-4 sm:justify-end">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button
                type="submit"
                className="bg-petroleo hover:bg-petroleo/90"
                disabled={addPaymentMutation.isPending || !calcResult}
              >
                {addPaymentMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Confirmar Cobro
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}