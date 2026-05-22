"use client";

import { format } from "date-fns";
import { useWatch, type UseFormReturn } from "react-hook-form";

import { Checkbox } from "@/shared/components/ui/checkbox";
import { DatePicker } from "@/shared/components/ui/date-picker";
import {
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
import type { ApiAccount, ApiPaymentMethod } from "@/shared/lib/api/types";

import {
  parseCreateClientFormDate,
  type ClientFormValues,
} from "./create-client-form-schema";

interface CreateClientPaymentFieldsProps {
  form: UseFormReturn<ClientFormValues>;
  accounts: ApiAccount[];
  methods: ApiPaymentMethod[];
}

export function CreateClientPaymentFields({
  form,
  accounts,
  methods,
}: CreateClientPaymentFieldsProps) {
  const paymentEnabled = useWatch({
    control: form.control,
    name: "payment_enabled",
  });

  return (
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
                      value={parseCreateClientFormDate(field.value)}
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
                      value={parseCreateClientFormDate(field.value)}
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
                    value={field.value != null ? String(field.value) : "none"}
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
                    value={field.value != null ? String(field.value) : "none"}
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
  );
}