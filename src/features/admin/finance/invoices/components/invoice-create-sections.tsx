"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/shared/components/ui/button";
import { Checkbox } from "@/shared/components/ui/checkbox";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/shared/components/ui/form";
import { Input } from "@/shared/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Separator } from "@/shared/components/ui/separator";
import type { CalculateInvoiceResponse } from "@/shared/lib/api/types";

import {
  formatInvoiceCurrency,
  type AccountOption,
  type InvoiceFormValues,
  type PaymentMethodOption,
  KNOWN_TAXES,
} from "./invoice-create-schema";

export function InvoiceItemsSection({
  fields,
  append,
  remove,
  control,
  services,
}: {
  fields: { id: string }[];
  append: (value: InvoiceFormValues["items"][0]) => void;
  remove: (index: number) => void;
  control: ReturnType<typeof useForm<InvoiceFormValues>>["control"];
  services: { id: number; name: string }[];
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">Items y servicios</span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            append({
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

      {fields.map((field, index) => (
        <div
          key={field.id}
          className="grid grid-cols-1 gap-3 rounded-lg border border-border/60 p-3 lg:grid-cols-12 lg:items-end"
        >
          <div className="min-w-0 lg:col-span-4">
            <FormField
              control={control}
              name={`items.${index}.service_id`}
              render={({ field: currentField }) => (
                <FormItem className="min-w-0">
                  <FormLabel className="text-xs">Servicio</FormLabel>
                  <Select
                    onValueChange={(value) => currentField.onChange(Number(value))}
                    value={currentField.value?.toString() ?? ""}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full min-w-0 text-xs">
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
              control={control}
              name={`items.${index}.quantity`}
              render={({ field: currentField }) => (
                <FormItem>
                  <FormLabel className="text-xs">Cantidad</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      className="text-xs"
                      value={currentField.value || ""}
                      onChange={(event) =>
                        currentField.onChange(
                          event.target.value ? Number(event.target.value) : 0,
                        )
                      }
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
          <div className="lg:col-span-2">
            <FormField
              control={control}
              name={`items.${index}.exempt`}
              render={({ field: currentField }) => (
                <FormItem>
                  <FormLabel className="text-xs">Exento</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      className="text-xs"
                      value={currentField.value ?? ""}
                      onChange={(event) =>
                        currentField.onChange(
                          event.target.value ? Number(event.target.value) : 0,
                        )
                      }
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
          <div className="lg:col-span-3">
            <FormField
              control={control}
              name={`items.${index}.total`}
              render={({ field: currentField }) => (
                <FormItem>
                  <FormLabel className="text-xs">Total</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      className="text-xs"
                      value={currentField.value || ""}
                      onChange={(event) =>
                        currentField.onChange(
                          event.target.value ? Number(event.target.value) : 0,
                        )
                      }
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
          <div className="flex justify-end lg:col-span-1 lg:justify-center">
            {fields.length > 1 ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive"
                onClick={() => remove(index)}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}

export function InvoiceTaxesSection({
  control,
}: {
  control: ReturnType<typeof useForm<InvoiceFormValues>>["control"];
}) {
  return (
    <div className="space-y-3">
      <span className="text-sm font-semibold">Impuestos</span>
      <div className="grid gap-3">
        {KNOWN_TAXES.map((tax, index) => (
          <FormField
            key={tax.tax_id}
            control={control}
            name={`taxes.${index}.enabled`}
            render={({ field }) => (
              <FormItem className="flex items-center gap-2 space-y-0 rounded-lg border border-border/60 p-3">
                <FormControl>
                  <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
                <FormLabel className="cursor-pointer text-xs font-medium">
                  {tax.name}
                  <span className="ml-1 text-muted-foreground">
                    {tax.calculation === "LESS" ? "Retención" : "Suma"}
                  </span>
                </FormLabel>
              </FormItem>
            )}
          />
        ))}
      </div>
    </div>
  );
}

export function InvoicePaymentsSection({
  fields,
  append,
  remove,
  control,
  accounts,
  paymentMethods,
}: {
  fields: { id: string }[];
  append: (value: InvoiceFormValues["payments"][0]) => void;
  remove: (index: number) => void;
  control: ReturnType<typeof useForm<InvoiceFormValues>>["control"];
  accounts: AccountOption[];
  paymentMethods: PaymentMethodOption[];
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">Pagos</span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append({ account_id: undefined, payment_method_id: undefined, amount: 0, reference: "" })}
        >
          <Plus className="mr-1 h-3 w-3" />
          Pago
        </Button>
      </div>

      {fields.map((field, index) => (
        <div
          key={field.id}
          className="grid grid-cols-1 gap-3 rounded-lg border border-border/60 p-3"
        >
          <FormField
            control={control}
            name={`payments.${index}.account_id`}
            render={({ field: currentField }) => (
              <FormItem>
                <FormLabel className="text-xs">Cuenta</FormLabel>
                <Select
                  onValueChange={(value) => currentField.onChange(Number(value))}
                  value={currentField.value?.toString() ?? ""}
                >
                  <FormControl>
                    <SelectTrigger className="text-xs">
                      <SelectValue placeholder="Seleccionar..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {accounts.map((account) => (
                      <SelectItem key={account.id} value={String(account.id)}>
                        {account.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name={`payments.${index}.payment_method_id`}
            render={({ field: currentField }) => (
              <FormItem>
                <FormLabel className="text-xs">Método</FormLabel>
                <Select
                  onValueChange={(value) => currentField.onChange(Number(value))}
                  value={currentField.value?.toString() ?? ""}
                >
                  <FormControl>
                    <SelectTrigger className="text-xs">
                      <SelectValue placeholder="Seleccionar..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {paymentMethods.map((paymentMethod) => (
                      <SelectItem key={paymentMethod.id} value={String(paymentMethod.id)}>
                        {paymentMethod.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name={`payments.${index}.amount`}
            render={({ field: currentField }) => (
              <FormItem>
                <FormLabel className="text-xs">Monto</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    className="text-xs"
                    value={currentField.value || ""}
                    onChange={(event) =>
                      currentField.onChange(
                        event.target.value ? Number(event.target.value) : 0,
                      )
                    }
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name={`payments.${index}.reference`}
            render={({ field: currentField }) => (
              <FormItem>
                <FormLabel className="text-xs">Referencia</FormLabel>
                <FormControl>
                  <Input
                    className="text-xs"
                    placeholder="REF-..."
                    {...currentField}
                    value={currentField.value ?? ""}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <div className="flex justify-end">
            {fields.length > 1 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive"
                onClick={() => remove(index)}
              >
                <Trash2 className="mr-1 h-3 w-3" />
                Quitar pago
              </Button>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}

export function InvoiceCalculatePreview({
  result,
}: {
  result: CalculateInvoiceResponse["data"];
}) {
  return (
    <div className="rounded-lg border border-border/60 bg-muted/40 p-4 text-sm">
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        <span className="text-muted-foreground">Subtotal</span>
        <span className="text-right font-medium">{formatInvoiceCurrency(result.sub_total)}</span>
        <span className="text-muted-foreground">Exento</span>
        <span className="text-right">{formatInvoiceCurrency(result.exempt_amount)}</span>
        <span className="text-muted-foreground">Base imponible</span>
        <span className="text-right">{formatInvoiceCurrency(result.base_amount)}</span>
        {result.taxes.map((tax) => (
          <React.Fragment key={tax.tax_id}>
            <span className="text-muted-foreground">{tax.name}</span>
            <span className="text-right">
              {tax.calculation === "LESS" ? "-" : ""}
              {formatInvoiceCurrency(tax.amount)}
            </span>
          </React.Fragment>
        ))}
        {result.total_igtf > 0 ? (
          <>
            <span className="text-muted-foreground">IGTF</span>
            <span className="text-right">{formatInvoiceCurrency(result.total_igtf)}</span>
          </>
        ) : null}
        <Separator className="col-span-2 my-1" />
        <span className="font-semibold">Total</span>
        <span className="text-right font-semibold">{formatInvoiceCurrency(result.total)}</span>
        <span className="font-semibold text-petroleo">Total a pagar</span>
        <span className="text-right font-bold text-petroleo">
          {formatInvoiceCurrency(result.total_to_pay)}
        </span>
      </div>
    </div>
  );
}