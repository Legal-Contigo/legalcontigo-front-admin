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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";

import { parseInvoiceFormDate, type ClientOption, type InvoiceFormValues } from "./invoice-create-schema";

interface InvoicePrimaryFieldsProps {
  control: Control<InvoiceFormValues>;
  clients: ClientOption[];
}

export function InvoicePrimaryFields({ control, clients }: InvoicePrimaryFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <FormField
        control={control}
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
        control={control}
        name="dollar"
        render={({ field }) => (
          <FormItem className="min-w-0">
            <FormLabel>Tasa USD *</FormLabel>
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