"use client";

import { format } from "date-fns";
import type { Control } from "react-hook-form";

import { DatePicker } from "@/shared/components/ui/date-picker";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/components/ui/form";
import { Input } from "@/shared/components/ui/input";

import {
  formatInvoiceClientOptionLabel,
  parseInvoiceFormDate,
  type ClientOption,
  type InvoiceFormValues,
} from "./invoice-create-schema";
import { InvoiceOptionCombobox } from "./invoice-option-combobox";

interface InvoicePrimaryFieldsProps {
  control: Control<InvoiceFormValues>;
  clients: ClientOption[];
  clientLabelsById?: Record<string, string>;
  clientSearch?: string;
  onClientSearchChange?: (value: string) => void;
  isClientsLoading?: boolean;
}

export function InvoicePrimaryFields({
  control,
  clients,
  clientLabelsById,
  clientSearch,
  onClientSearchChange,
  isClientsLoading = false,
}: InvoicePrimaryFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <FormField
        control={control}
        name="client_id"
        render={({ field }) => (
          <FormItem className="min-w-0">
            <FormLabel>Cliente *</FormLabel>
            <FormControl>
              <InvoiceOptionCombobox
                options={clients.map((client) => ({
                  id: client.id,
                  label: formatInvoiceClientOptionLabel(client),
                  keywords: [client.name, client.email].filter(Boolean).join(" "),
                }))}
                value={field.value}
                onSelect={(value) => {
                  field.onChange(Number(value));
                  onClientSearchChange?.("");
                }}
                selectedLabel={
                  field.value ? clientLabelsById?.[String(field.value)] : undefined
                }
                placeholder="Buscar cliente..."
                searchPlaceholder="Buscar cliente por nombre..."
                emptyText={
                  clientSearch?.trim()
                    ? "No se encontraron clientes con esa búsqueda."
                    : "Escriba para buscar clientes."
                }
                search={clientSearch}
                onSearchChange={onClientSearchChange}
                isLoading={isClientsLoading}
                loadingText="Buscando clientes..."
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="dollar"
        render={({ field }) => (
          <FormItem className="min-w-0">
            <FormLabel>Tasa de cambio *</FormLabel>
            <FormControl>
              <Input
                type="number"
                step="0.01"
                className="min-w-0"
                placeholder="36.50"
                value={field.value || ""}
                onChange={(event) => field.onChange(event.target.value ? Number(event.target.value) : 0)}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="dollar_date"
        render={({ field }) => (
          <FormItem className="min-w-0">
            <FormLabel>Fecha tasa *</FormLabel>
            <FormControl>
              <DatePicker
                value={parseInvoiceFormDate(field.value)}
                onChange={(date) => field.onChange(date ? format(date, "yyyy-MM-dd") : "")}
                placeholder="Seleccionar fecha"
                className="h-9 min-w-0"
                displayFormat="dd/MM/yyyy"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}