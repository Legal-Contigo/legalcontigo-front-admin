"use client";

import type { Control } from "react-hook-form";

import { Checkbox } from "@/shared/components/ui/checkbox";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/shared/components/ui/form";

import { KNOWN_TAXES, type InvoiceFormValues } from "./invoice-create-schema";

interface InvoiceTaxesSectionProps {
  control: Control<InvoiceFormValues>;
}

export function InvoiceTaxesSection({ control }: InvoiceTaxesSectionProps) {
  return (
    <div className="space-y-3">
      <span className="text-sm font-semibold">Impuestos</span>
      <div className="grid gap-3 lg:grid-cols-3">
        {KNOWN_TAXES.map((tax, index) => (
          <FormField
            key={tax.tax_id}
            control={control}
            name={`taxes.${index}.enabled`}
            render={({ field }) => (
              <FormItem className="flex min-h-14 items-center gap-2 space-y-0 rounded-lg border border-border/60 p-3">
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