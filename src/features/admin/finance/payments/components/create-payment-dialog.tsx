"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format, parseISO } from "date-fns";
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
import { Textarea } from "@/shared/components/ui/textarea";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";
import { DatePicker } from "@/shared/components/ui/date-picker";
import { Loader2 } from "lucide-react";
import { useAccountsList } from "@/shared/hooks/use-accounts";
import { usePaymentMethodsList } from "@/shared/hooks/use-payment-methods";
import { getAccountCurrencyCode } from "@/shared/lib/api";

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

interface CreatePaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: PaymentFormValues) => void;
  isLoading?: boolean;
  editData?: (PaymentFormValues & { id: number }) | null;
}

function parseFormDate(value?: string | null) {
  if (!value) {
    return undefined;
  }

  const parsedDate = parseISO(value);
  return Number.isNaN(parsedDate.getTime()) ? undefined : parsedDate;
}

export function CreatePaymentDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
  editData,
}: CreatePaymentDialogProps) {
  const isEdit = !!editData;
  const { data: accountsData } = useAccountsList();
  const { data: methodsData } = usePaymentMethodsList();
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
      dollar_date: "",
      description: "",
    },
  });

  React.useEffect(() => {
    if (open && editData) {
      form.reset({
        amount: editData.amount,
        reference: editData.reference ?? "",
        account_id: editData.account_id ?? null,
        payment_method_id: editData.payment_method_id ?? null,
        dollar: editData.dollar,
        dollar_date: editData.dollar_date,
        description: editData.description ?? "",
      });
    } else if (!open) {
      form.reset({
        amount: 0, reference: "", account_id: null, payment_method_id: null,
        dollar: 0, dollar_date: "", description: "",
      });
    }
  }, [open, editData, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-2rem)] max-w-160 max-h-[90vh] flex flex-col overflow-hidden p-0">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle>{isEdit ? "Editar Pago" : "Nuevo Pago"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Modifique los datos del pago." : "Registre un nuevo pago."}
          </DialogDescription>
        </DialogHeader>
        <Separator />
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-4">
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
                        onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : 0)}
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
                      <Input placeholder="Nro. referencia" {...field} value={field.value ?? ""} />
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
                  <FormItem className="min-w-0">
                    <FormLabel>Cuenta</FormLabel>
                    <Select
                      onValueChange={(v) => field.onChange(v ? Number(v) : null)}
                      value={field.value?.toString() ?? ""}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full min-w-0">
                          <SelectValue placeholder="Seleccionar..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {accounts.map((a) => (
                          <SelectItem key={a.id} value={String(a.id)}>
                            {a.name} ({getAccountCurrencyCode(a)}) — Saldo: {Number(a.balance || 0).toLocaleString("es-VE")} {getAccountCurrencyCode(a)}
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
                  <FormItem className="min-w-0">
                    <FormLabel>Método de Pago</FormLabel>
                    <Select
                      onValueChange={(v) => field.onChange(v ? Number(v) : null)}
                      value={field.value?.toString() ?? ""}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full min-w-0">
                          <SelectValue placeholder="Seleccionar..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {methods.map((m) => (
                          <SelectItem key={m.id} value={String(m.id)}>
                            {m.name}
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
                        onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : 0)}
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
                        value={parseFormDate(field.value)}
                        onChange={(date) => field.onChange(date ? format(date, "yyyy-MM-dd") : "")}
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
            </div>
            <Separator />
            <DialogFooter className="px-6 py-4 sm:justify-end">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-petroleo hover:bg-petroleo/90" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEdit ? "Guardar Cambios" : "Crear Pago"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
