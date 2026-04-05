"use client";

import * as React from "react";
import { format, parseISO } from "date-fns";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { Separator } from "@/shared/components/ui/separator";
import { DatePicker } from "@/shared/components/ui/date-picker";
import { Loader2, Plus, Trash2, Calculator } from "lucide-react";
import { useCalculateInvoice } from "@/shared/hooks/use-invoices";
import { useServicesList } from "@/shared/hooks/use-services";
import type {
  CreateInvoiceRequest,
  CalculateInvoiceResponse,
} from "@/shared/lib/api/types";

// ─── Schema ───────────────────────────────────────────────────────────────────

const invoiceItemSchema = z.object({
  service_id: z.number({ message: "Servicio requerido" }),
  quantity: z.number().min(0.01, "Requerido"),
  exempt: z.number().min(0, "Mínimo 0"),
  total: z.number().min(0, "Requerido"),
});

const invoiceTaxSchema = z.object({
  tax_id: z.number(),
  enabled: z.boolean(),
  percentage: z.number().optional(),
});

const invoicePaymentSchema = z.object({
  payment_id: z.number().optional(),
  account_id: z.number().optional(),
  payment_method_id: z.number().optional(),
  amount: z.number().min(0, "Requerido"),
  reference: z.string().optional(),
});

const invoiceFormSchema = z.object({
  client_id: z.number({ message: "Cliente requerido" }),
  dollar: z.number().min(0.01, "Tasa requerida"),
  dollar_date: z.string().min(1, "Fecha requerida"),
  items: z.array(invoiceItemSchema).min(1, "Al menos un item"),
  taxes: z.array(invoiceTaxSchema),
  payments: z.array(invoicePaymentSchema).min(1, "Al menos un pago"),
});

type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;

// ─── Known taxes (discovered from backend) ────────────────────────────────────

const KNOWN_TAXES = [
  { tax_id: 1, name: "IVA 16%", percentage: 16, calculation: "ADD" as const },
  { tax_id: 2, name: "ISLR 2%", percentage: 2, calculation: "LESS" as const },
  { tax_id: 3, name: "Municipal 3%", percentage: 3, calculation: "ADD" as const },
];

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

function parseFormDate(value?: string | null) {
  if (!value) {
    return undefined;
  }

  const parsedDate = parseISO(value);
  return Number.isNaN(parsedDate.getTime()) ? undefined : parsedDate;
}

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
    defaultValues: {
      client_id: undefined,
      dollar: 0,
      dollar_date: new Date().toISOString().split("T")[0],
      items: [{ service_id: undefined as unknown as number, quantity: 1, exempt: 0, total: 0 }],
      taxes: KNOWN_TAXES.map((t) => ({ tax_id: t.tax_id, enabled: false, percentage: t.percentage })),
      payments: [{ account_id: undefined, payment_method_id: undefined, amount: 0, reference: "" }],
    },
  });

  const itemsField = useFieldArray({ control: form.control, name: "items" });
  const paymentsField = useFieldArray({ control: form.control, name: "payments" });

  React.useEffect(() => {
    if (!open) {
      form.reset();
      setCalcResult(null);
    }
  }, [open, form]);

  function handleCalculate() {
    const values = form.getValues();
    const enabledTaxes = values.taxes.filter((t) => t.enabled).map((t) => ({
      tax_id: t.tax_id,
      ...(t.percentage ? { percentage: t.percentage } : {}),
    }));
    const paymentsList = values.payments
      .filter((p) => p.amount > 0)
      .map((p) => ({
        ...(p.payment_id ? { payment_id: p.payment_id } : {}),
        ...(p.account_id ? { account_id: p.account_id } : {}),
        ...(p.payment_method_id ? { payment_method_id: p.payment_method_id } : {}),
        amount: p.amount,
        ...(p.reference ? { reference: p.reference } : {}),
      }));

    calculateMutation.mutate(
      {
        dollar: values.dollar,
        items: values.items.map((i) => ({ total: i.total, exempt: i.exempt })),
        taxes: enabledTaxes.length > 0 ? enabledTaxes : undefined,
        payments: paymentsList.length > 0 ? paymentsList : undefined,
      },
      { onSuccess: (res) => setCalcResult(res.data) },
    );
  }

  function handleFormSubmit(values: InvoiceFormValues) {
    if (!calcResult) return;
    const enabledTaxes = values.taxes.filter((t) => t.enabled);
    const taxPayloads = calcResult.taxes.map((ct) => ({
      tax_id: ct.tax_id,
      percentage: ct.percentage,
      base_amount: calcResult.base_amount,
      amount: ct.amount,
    }));

    const paymentPayloads = values.payments.filter((p) => p.amount > 0).map((p) => {
      const calcP = calcResult.payments.find((cp) => cp.payment_method_id === p.payment_method_id);
      return {
        ...(p.payment_id ? { payment_id: p.payment_id } : {}),
        ...(p.account_id ? { account_id: p.account_id } : {}),
        ...(p.payment_method_id ? { payment_method_id: p.payment_method_id } : {}),
        amount: p.amount,
        reference: p.reference ?? "",
        igtf: calcP?.igtf ?? 0,
      };
    });

    onSubmit({
      client_id: values.client_id,
      sub_total: calcResult.sub_total,
      exempt_amount: calcResult.exempt_amount,
      base_amount: calcResult.base_amount,
      total: calcResult.total,
      total_to_pay: calcResult.total_to_pay,
      dollar: values.dollar,
      dollar_date: values.dollar_date,
      items: values.items.map((i) => ({
        service_id: i.service_id,
        quantity: i.quantity,
        exempt: i.exempt,
        total: i.total,
      })),
      payments: paymentPayloads,
      taxes: enabledTaxes.length > 0 ? taxPayloads : undefined,
    });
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
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
              <FormField control={form.control} name="client_id" render={({ field }) => (
                <FormItem className="min-w-0">
                  <FormLabel>Cliente *</FormLabel>
                  <Select onValueChange={(v) => field.onChange(Number(v))} value={field.value?.toString() ?? ""}>
                    <FormControl><SelectTrigger className="w-full min-w-0"><SelectValue placeholder="Seleccionar..." /></SelectTrigger></FormControl>
                    <SelectContent>{clients.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                    ))}</SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="dollar" render={({ field }) => (
                <FormItem>
                  <FormLabel>Tasa USD *</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" placeholder="36.50" value={field.value || ""} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : 0)} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="dollar_date" render={({ field }) => (
                <FormItem>
                  <FormLabel>Fecha Tasa *</FormLabel>
                  <FormControl>
                    <DatePicker
                      value={parseFormDate(field.value)}
                      onChange={(date) => field.onChange(date ? format(date, "yyyy-MM-dd") : "")}
                      placeholder="Seleccionar fecha"
                      className="h-9"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              </div>

              <Separator />

              <ItemsSection fields={itemsField.fields} append={itemsField.append} remove={itemsField.remove} control={form.control} services={services} />

              <Separator />

              <TaxesSection control={form.control} />

              <Separator />

              <PaymentsSection fields={paymentsField.fields} append={paymentsField.append} remove={paymentsField.remove} control={form.control} accounts={accounts} paymentMethods={paymentMethods} />

              <Separator />

              <div className="space-y-3">
                <Button type="button" variant="outline" className="w-full" onClick={handleCalculate} disabled={calculateMutation.isPending}>
                  {calculateMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Calculator className="mr-2 h-4 w-4" />}
                  Calcular Totales
                </Button>
                {calcResult && <CalculatePreview result={calcResult} />}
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

// ─── Sub-components ───────────────────────────────────────────────────────────

function ItemsSection({ fields, append, remove, control, services }: {
  fields: { id: string }[];
  append: (v: InvoiceFormValues["items"][0]) => void;
  remove: (i: number) => void;
  control: ReturnType<typeof useForm<InvoiceFormValues>>["control"];
  services: { id: number; name: string }[];
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">Items / Servicios</span>
        <Button type="button" variant="outline" size="sm" onClick={() => append({ service_id: undefined as unknown as number, quantity: 1, exempt: 0, total: 0 })}>
          <Plus className="mr-1 h-3 w-3" /> Item
        </Button>
      </div>
      {fields.map((field, idx) => (
        <div key={field.id} className="grid grid-cols-1 gap-2 rounded-md border p-2 lg:grid-cols-12 lg:items-end">
          <div className="min-w-0 lg:col-span-4">
            <FormField control={control} name={`items.${idx}.service_id`} render={({ field: f }) => (
              <FormItem className="min-w-0">
                <FormLabel className="text-xs">Servicio</FormLabel>
                <Select onValueChange={(v) => f.onChange(Number(v))} value={f.value?.toString() ?? ""}>
                  <FormControl><SelectTrigger className="h-8 w-full min-w-0 text-xs"><SelectValue placeholder="..." /></SelectTrigger></FormControl>
                  <SelectContent>{services.map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
                  ))}</SelectContent>
                </Select>
              </FormItem>
            )} />
          </div>
          <div className="lg:col-span-2">
            <FormField control={control} name={`items.${idx}.quantity`} render={({ field: f }) => (
              <FormItem><FormLabel className="text-xs">Cant.</FormLabel><FormControl>
                <Input type="number" className="h-8 text-xs" value={f.value || ""} onChange={(e) => f.onChange(e.target.value ? Number(e.target.value) : 0)} />
              </FormControl></FormItem>
            )} />
          </div>
          <div className="lg:col-span-2">
            <FormField control={control} name={`items.${idx}.exempt`} render={({ field: f }) => (
              <FormItem><FormLabel className="text-xs">Exento</FormLabel><FormControl>
                <Input type="number" step="0.01" className="h-8 text-xs" value={f.value ?? ""} onChange={(e) => f.onChange(e.target.value ? Number(e.target.value) : 0)} />
              </FormControl></FormItem>
            )} />
          </div>
          <div className="lg:col-span-3">
            <FormField control={control} name={`items.${idx}.total`} render={({ field: f }) => (
              <FormItem><FormLabel className="text-xs">Total</FormLabel><FormControl>
                <Input type="number" step="0.01" className="h-8 text-xs" value={f.value || ""} onChange={(e) => f.onChange(e.target.value ? Number(e.target.value) : 0)} />
              </FormControl></FormItem>
            )} />
          </div>
          <div className="flex justify-end lg:col-span-1 lg:justify-center">
            {fields.length > 1 && (
              <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => remove(idx)}><Trash2 className="h-3 w-3" /></Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function TaxesSection({ control }: { control: ReturnType<typeof useForm<InvoiceFormValues>>["control"] }) {
  return (
    <div className="space-y-2">
      <span className="text-sm font-semibold">Impuestos</span>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        {KNOWN_TAXES.map((tax, idx) => (
          <FormField key={tax.tax_id} control={control} name={`taxes.${idx}.enabled`} render={({ field }) => (
            <FormItem className="flex items-center gap-2 space-y-0 rounded-md border p-3">
              <FormControl>
                <Checkbox checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
              <FormLabel className="text-xs font-medium cursor-pointer">
                {tax.name} <span className="text-muted-foreground">({tax.calculation === "LESS" ? "Retención" : "Suma"})</span>
              </FormLabel>
            </FormItem>
          )} />
        ))}
      </div>
    </div>
  );
}

function PaymentsSection({ fields, append, remove, control, accounts, paymentMethods }: {
  fields: { id: string }[];
  append: (v: InvoiceFormValues["payments"][0]) => void;
  remove: (i: number) => void;
  control: ReturnType<typeof useForm<InvoiceFormValues>>["control"];
  accounts: AccountOption[];
  paymentMethods: PaymentMethodOption[];
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">Pagos</span>
        <Button type="button" variant="outline" size="sm" onClick={() => append({ account_id: undefined, payment_method_id: undefined, amount: 0, reference: "" })}>
          <Plus className="mr-1 h-3 w-3" /> Pago
        </Button>
      </div>
      {fields.map((field, idx) => (
        <div key={field.id} className="grid grid-cols-1 gap-2 rounded-md border p-2 lg:grid-cols-12 lg:items-end">
          <div className="min-w-0 lg:col-span-3">
            <FormField control={control} name={`payments.${idx}.account_id`} render={({ field: f }) => (
              <FormItem className="min-w-0">
                <FormLabel className="text-xs">Cuenta</FormLabel>
                <Select onValueChange={(v) => f.onChange(Number(v))} value={f.value?.toString() ?? ""}>
                  <FormControl><SelectTrigger className="h-8 w-full min-w-0 text-xs"><SelectValue placeholder="..." /></SelectTrigger></FormControl>
                  <SelectContent>{accounts.map((a) => (
                    <SelectItem key={a.id} value={String(a.id)}>{a.name}</SelectItem>
                  ))}</SelectContent>
                </Select>
              </FormItem>
            )} />
          </div>
          <div className="min-w-0 lg:col-span-3">
            <FormField control={control} name={`payments.${idx}.payment_method_id`} render={({ field: f }) => (
              <FormItem className="min-w-0">
                <FormLabel className="text-xs">Método</FormLabel>
                <Select onValueChange={(v) => f.onChange(Number(v))} value={f.value?.toString() ?? ""}>
                  <FormControl><SelectTrigger className="h-8 w-full min-w-0 text-xs"><SelectValue placeholder="..." /></SelectTrigger></FormControl>
                  <SelectContent>{paymentMethods.map((m) => (
                    <SelectItem key={m.id} value={String(m.id)}>{m.name}</SelectItem>
                  ))}</SelectContent>
                </Select>
              </FormItem>
            )} />
          </div>
          <div className="lg:col-span-2">
            <FormField control={control} name={`payments.${idx}.amount`} render={({ field: f }) => (
              <FormItem><FormLabel className="text-xs">Monto</FormLabel><FormControl>
                <Input type="number" step="0.01" className="h-8 text-xs" value={f.value || ""} onChange={(e) => f.onChange(e.target.value ? Number(e.target.value) : 0)} />
              </FormControl></FormItem>
            )} />
          </div>
          <div className="lg:col-span-3">
            <FormField control={control} name={`payments.${idx}.reference`} render={({ field: f }) => (
              <FormItem><FormLabel className="text-xs">Referencia</FormLabel><FormControl>
                <Input className="h-8 text-xs" placeholder="REF-..." {...f} value={f.value ?? ""} />
              </FormControl></FormItem>
            )} />
          </div>
          <div className="flex justify-end lg:col-span-1 lg:justify-center">
            {fields.length > 1 && (
              <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => remove(idx)}><Trash2 className="h-3 w-3" /></Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function CalculatePreview({ result }: { result: CalculateInvoiceResponse["data"] }) {
  const fmt = (v: number) => new Intl.NumberFormat("es-VE", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(v);
  return (
    <div className="rounded-lg border bg-muted/50 p-4 space-y-2 text-sm">
      <h4 className="font-semibold text-petroleo">Vista Previa</h4>
      <div className="grid grid-cols-2 gap-x-6 gap-y-1">
        <span className="text-muted-foreground">Subtotal:</span><span className="text-right font-medium">{fmt(result.sub_total)}</span>
        <span className="text-muted-foreground">Exento:</span><span className="text-right">{fmt(result.exempt_amount)}</span>
        <span className="text-muted-foreground">Base Imponible:</span><span className="text-right">{fmt(result.base_amount)}</span>
        {result.taxes.map((t) => (
          <React.Fragment key={t.tax_id}>
            <span className="text-muted-foreground">{t.name} ({t.calculation === "LESS" ? "−" : "+"}):</span>
            <span className="text-right">{t.calculation === "LESS" ? "−" : ""}{fmt(t.amount)}</span>
          </React.Fragment>
        ))}
        {result.total_igtf > 0 && (<><span className="text-muted-foreground">IGTF:</span><span className="text-right">{fmt(result.total_igtf)}</span></>)}
        <Separator className="col-span-2 my-1" />
        <span className="font-semibold">Total:</span><span className="text-right font-bold">{fmt(result.total)}</span>
        <span className="font-semibold">Total a Pagar:</span><span className="text-right font-bold text-petroleo">{fmt(result.total_to_pay)}</span>
        <span className="text-muted-foreground">Total USD:</span><span className="text-right">{fmt(result.total_dollar)}</span>
      </div>
    </div>
  );
}
