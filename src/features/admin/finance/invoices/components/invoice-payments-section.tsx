"use client";

import { Plus, Trash2 } from "lucide-react";
import type { Control, UseFormSetValue } from "react-hook-form";

import { Button } from "@/shared/components/ui/button";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/shared/components/ui/form";
import { Input } from "@/shared/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";

import { ExistingPaymentCombobox } from "./existing-payment-combobox";
import {
  createInvoicePaymentDefault,
  type AccountOption,
  type ExistingPaymentOption,
  type InvoiceFormValues,
  type PaymentMethodOption,
} from "./invoice-create-schema";

interface InvoicePaymentsSectionProps {
  fields: { id: string }[];
  payments: InvoiceFormValues["payments"];
  append: (value: InvoiceFormValues["payments"][0]) => void;
  remove: (index: number) => void;
  control: Control<InvoiceFormValues>;
  setValue: UseFormSetValue<InvoiceFormValues>;
  accounts: AccountOption[];
  paymentMethods: PaymentMethodOption[];
  existingPayments?: ExistingPaymentOption[];
  paymentSearch?: string;
  onPaymentSearchChange?: (value: string) => void;
  isPaymentsLoading?: boolean;
  allowExistingPayments?: boolean;
}

export function InvoicePaymentsSection({
  fields,
  payments,
  append,
  remove,
  control,
  setValue,
  accounts,
  paymentMethods,
  existingPayments = [],
  paymentSearch = "",
  onPaymentSearchChange,
  isPaymentsLoading,
  allowExistingPayments = true,
}: InvoicePaymentsSectionProps) {
  const paymentSearchHandler = onPaymentSearchChange ?? (() => undefined);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold">Pagos</span>
        <div className="flex flex-wrap gap-2">
          {allowExistingPayments ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append(createInvoicePaymentDefault("existing"))}
            >
              <Plus className="mr-1 h-3 w-3" />
              Pago Existente
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append(createInvoicePaymentDefault("manual"))}
          >
            <Plus className="mr-1 h-3 w-3" />
            {allowExistingPayments ? "Pago Manual" : "Pago"}
          </Button>
        </div>
      </div>

      {fields.map((field, index) => {
        const paymentSource = allowExistingPayments
          ? (payments[index]?.source ?? "existing")
          : "manual";

        return (
          <div
            key={field.id}
            className="grid grid-cols-1 gap-3 rounded-lg border border-border/60 p-3"
          >
            {allowExistingPayments ? (
              <FormField
                control={control}
                name={`payments.${index}.source`}
                render={({ field: currentField }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Origen</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        currentField.onChange(value);

                        if (value === "manual") {
                          setValue(`payments.${index}.payment_id`, undefined);
                          setValue(`payments.${index}.reference`, "");
                          setValue(`payments.${index}.amount`, 0);
                        }

                        if (value === "existing") {
                          setValue(`payments.${index}.account_id`, undefined);
                          setValue(`payments.${index}.payment_method_id`, undefined);
                        }
                      }}
                      value={paymentSource}
                    >
                      <FormControl>
                        <SelectTrigger className="text-xs">
                          <SelectValue placeholder="Seleccionar..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="existing">Pago existente</SelectItem>
                        <SelectItem value="manual">Pago manual</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            ) : null}

            {paymentSource === "existing" ? (
              <>
                <FormField
                  control={control}
                  name={`payments.${index}.payment_id`}
                  render={({ field: currentField }) => (
                    <FormItem>
                      <FormLabel className="text-xs">Pago existente</FormLabel>
                      <FormControl>
                        <ExistingPaymentCombobox
                          payments={existingPayments}
                          value={currentField.value}
                          search={paymentSearch}
                          onSearchChange={paymentSearchHandler}
                          isLoading={isPaymentsLoading}
                          onSelect={(paymentId) => {
                            const selected = existingPayments.find((payment) => payment.id === paymentId);
                            currentField.onChange(paymentId);
                            setValue(`payments.${index}.amount`, selected?.amount ?? 0);
                            setValue(`payments.${index}.reference`, selected?.reference ?? "");
                          }}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                {payments[index]?.payment_id ? (
                  <div className="rounded-md border border-dashed border-border/60 bg-muted/30 p-3 text-xs text-muted-foreground">
                    {(() => {
                      const selected = existingPayments.find(
                        (payment) => payment.id === payments[index]?.payment_id,
                      );

                      if (!selected) {
                        return "Seleccione un pago del listado.";
                      }

                      return [
                        selected.account ? `Cuenta: ${selected.account}` : null,
                        selected.payment_method ? `Método: ${selected.payment_method}` : null,
                        selected.description ? `Desc.: ${selected.description}` : null,
                      ]
                        .filter(Boolean)
                        .join(" | ");
                    })()}
                  </div>
                ) : null}
              </>
            ) : (
              <>
                <FormField
                  control={control}
                  name={`payments.${index}.account_id`}
                  render={({ field: currentField }) => (
                    <FormItem>
                      <FormLabel className="text-xs">Cuenta</FormLabel>
                      <Select
                        onValueChange={(value) => currentField.onChange(value ? Number(value) : undefined)}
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
                        onValueChange={(value) => currentField.onChange(value ? Number(value) : undefined)}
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
              </>
            )}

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
                      className="w-full text-xs"
                      value={currentField.value || ""}
                      onChange={(event) =>
                        currentField.onChange(event.target.value ? Number(event.target.value) : 0)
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
        );
      })}
    </div>
  );
}