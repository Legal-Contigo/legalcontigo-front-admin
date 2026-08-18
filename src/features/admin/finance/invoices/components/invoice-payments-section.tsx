"use client";

import { CircleHelp, Plus, Trash2 } from "lucide-react";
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
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/components/ui/tooltip";

import { ExistingPaymentCombobox } from "./existing-payment-combobox";
import {
  createInvoicePaymentDefault,
  type AccountOption,
  type ExistingPaymentOption,
  type InvoicePaymentsFormValues,
  type PaymentMethodOption,
} from "./invoice-create-schema";

interface InvoicePaymentsSectionProps {
  fields: { id: string }[];
  payments: InvoicePaymentsFormValues["payments"];
  append: (value: InvoicePaymentsFormValues["payments"][0]) => void;
  remove: (index: number) => void;
  control: Control<InvoicePaymentsFormValues>;
  setValue: UseFormSetValue<InvoicePaymentsFormValues>;
  accounts: AccountOption[];
  paymentMethods: PaymentMethodOption[];
  existingPayments?: ExistingPaymentOption[];
  paymentSearch?: string;
  onPaymentSearchChange?: (value: string) => void;
  isPaymentsLoading?: boolean;
  allowExistingPayments?: boolean;
  heading?: string | null;
  showActions?: boolean;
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
  heading = "Pagos",
  showActions = true,
}: InvoicePaymentsSectionProps) {
  const paymentSearchHandler = onPaymentSearchChange ?? (() => undefined);
  const hasHeading = heading !== null;
  const showToolbar = hasHeading || showActions;

  return (
    <div className="space-y-3">
      {showToolbar ? (
        <div
          className={
            hasHeading
              ? "flex flex-wrap items-center justify-between gap-2"
              : "flex flex-wrap justify-end gap-2"
          }
        >
          {hasHeading ? <span className="text-sm font-semibold">{heading}</span> : null}
          {showActions ? (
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
          ) : null}
        </div>
      ) : null}

      {fields.map((field, index) => {
        const paymentSource = allowExistingPayments
          ? (payments[index]?.source ?? "existing")
          : "manual";
        const selectedExistingPayment = payments[index]?.payment_id
          ? existingPayments.find((payment) => payment.id === payments[index]?.payment_id)
          : undefined;
        const existingPaymentSummary = selectedExistingPayment
          ? [
              selectedExistingPayment.account ? `Cuenta: ${selectedExistingPayment.account}` : null,
              selectedExistingPayment.payment_method ? `Método: ${selectedExistingPayment.payment_method}` : null,
              selectedExistingPayment.description ? `Desc.: ${selectedExistingPayment.description}` : null,
            ]
              .filter(Boolean)
              .join(" | ")
          : "Seleccione un pago del listado.";

        return (
          <div
            key={field.id}
            className="grid min-w-0 grid-cols-1 gap-3 rounded-lg border border-border/60 p-3"
          >
            {allowExistingPayments ? (
              <FormField
                control={control}
                name={`payments.${index}.source`}
                render={({ field: currentField }) => (
                  <FormItem className="min-w-0">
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
                        <SelectTrigger className="w-full min-w-0 text-xs">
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
              <FormField
                control={control}
                name={`payments.${index}.payment_id`}
                render={({ field: currentField }) => (
                  <FormItem className="min-w-0">
                    <FormLabel className="text-xs">Pago existente</FormLabel>
                    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                      <div className="min-w-0">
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
                      </div>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="h-9 w-9 shrink-0"
                            aria-label="Ver detalle del pago seleccionado"
                          >
                            <CircleHelp className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="top" align="end" className="max-w-80">
                          <p>{existingPaymentSummary}</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </FormItem>
                )}
              />
            ) : (
              <>
                <FormField
                  control={control}
                  name={`payments.${index}.account_id`}
                  render={({ field: currentField }) => (
                    <FormItem className="min-w-0">
                      <FormLabel className="text-xs">Cuenta</FormLabel>
                      <Select
                        onValueChange={(value) => currentField.onChange(value ? Number(value) : undefined)}
                        value={currentField.value?.toString() ?? ""}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full min-w-0 text-xs">
                            <SelectValue placeholder="Seleccionar..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {accounts.map((account) => (
                            <SelectItem key={account.id} value={String(account.id)}>
                              {account.name} ({account.currency}){account.balance !== undefined ? ` — Saldo: ${Number(account.balance).toLocaleString("es-VE")} ${account.currency}` : ""}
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
                    <FormItem className="min-w-0">
                      <FormLabel className="text-xs">Método</FormLabel>
                      <Select
                        onValueChange={(value) => currentField.onChange(value ? Number(value) : undefined)}
                        value={currentField.value?.toString() ?? ""}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full min-w-0 text-xs">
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

            <div className="grid gap-3 md:grid-cols-2">
              <FormField
                control={control}
                name={`payments.${index}.amount`}
                render={({ field: currentField }) => (
                  <FormItem className="min-w-0">
                    <FormLabel className="text-xs">Monto</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        className="w-full min-w-0 text-xs"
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
                  <FormItem className="min-w-0">
                    <FormLabel className="text-xs">Referencia</FormLabel>
                    <FormControl>
                      <Input
                        className="min-w-0 text-xs"
                        placeholder="REF-..."
                        {...currentField}
                        value={currentField.value ?? ""}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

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