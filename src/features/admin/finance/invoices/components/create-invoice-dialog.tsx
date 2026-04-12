"use client";

import * as React from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Form } from "@/shared/components/ui/form";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";
import { Loader2, Calculator } from "lucide-react";
import { useCalculateInvoice } from "@/shared/hooks/use-invoices";
import { useServicesList } from "@/shared/hooks/use-services";
import type {
  CreateInvoiceRequest,
  CalculateInvoiceResponse,
} from "@/shared/lib/api/types";

// ─── Props ────────────────────────────────────────────────────────────────────

interface ClientOption { id: string | number; name: string }
interface AccountOption { id: number; name: string; nro_account: string | null }
interface PaymentMethodOption { id: number; name: string; has_igtf?: boolean }

interface CreateInvoiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateInvoiceRequest) => void;
  isLoading?: boolean;
  clients: ClientOption[];
  accounts: AccountOption[];
  paymentMethods: PaymentMethodOption[];
}

import {
  buildCreateInvoicePayload,
  buildInvoiceCalculatePayload,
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

export function CreateInvoiceDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
  clients,
  accounts,
  paymentMethods,
}: CreateInvoiceDialogProps) {
  const { data: servicesData } = useServicesList({ per_page: 100 });
  const services = Array.isArray(servicesData) ? servicesData : servicesData?.data ?? [];
  const calculateMutation = useCalculateInvoice();
  const [calcResult, setCalcResult] = React.useState<CalculateInvoiceResponse["data"] | null>(null);

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: getDefaultInvoiceFormValues("manual"),
  });

  const itemsField = useFieldArray({ control: form.control, name: "items" });
  const paymentsField = useFieldArray({ control: form.control, name: "payments" });

  React.useEffect(() => {
    if (!open) {
      form.reset(getDefaultInvoiceFormValues("manual"));
      setCalcResult(null);
    }
  }, [open, form]);

  function handleCalculate() {
    calculateMutation.mutate(
      buildInvoiceCalculatePayload(form.getValues()),
      { onSuccess: (res) => setCalcResult(res.data) },
    );
  }

  function handleFormSubmit(values: InvoiceFormValues) {
    if (!calcResult) return;
    onSubmit(buildCreateInvoicePayload(values, calcResult));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="5xl" className="w-[calc(100vw-2rem)] max-h-[90vh] flex flex-col overflow-hidden p-0">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle>Nueva Factura</DialogTitle>
          <DialogDescription>
            Agregue items, impuestos y pagos. Use &quot;Calcular&quot; para previsualizar totales antes de guardar.
          </DialogDescription>
        </DialogHeader>
        <Separator />
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-4 overflow-x-hidden overflow-y-auto px-6 py-4">
              <InvoicePrimaryFields control={form.control} clients={clients} />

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

              <Separator />

              <InvoicePaymentsSection
                fields={paymentsField.fields}
                payments={form.watch("payments")}
                append={paymentsField.append}
                remove={paymentsField.remove}
                control={form.control}
                setValue={form.setValue}
                accounts={accounts}
                paymentMethods={paymentMethods}
                allowExistingPayments={false}
              />

              <Separator />

              <div className="space-y-3">
                <Button type="button" variant="outline" className="w-full" onClick={handleCalculate} disabled={calculateMutation.isPending}>
                  {calculateMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Calculator className="mr-2 h-4 w-4" />}
                  Calcular Totales
                </Button>
                {calcResult ? <InvoiceCalculatePreview result={calcResult} /> : null}
              </div>
            </div>

            <Separator />
            <DialogFooter className="px-6 py-4 sm:justify-end">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
              <Button type="submit" className="bg-petroleo hover:bg-petroleo/90" disabled={isLoading || !calcResult}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Crear Factura
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
