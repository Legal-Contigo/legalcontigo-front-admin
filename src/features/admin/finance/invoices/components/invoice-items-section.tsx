"use client";

import { Plus, Trash2 } from "lucide-react";
import type { Control } from "react-hook-form";

import { Button } from "@/shared/components/ui/button";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/shared/components/ui/form";
import { Input } from "@/shared/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";

import type { InvoiceFormValues } from "./invoice-create-schema";

interface InvoiceItemsSectionProps {
  fields: { id: string }[];
  append: (value: InvoiceFormValues["items"][0]) => void;
  remove: (index: number) => void;
  control: Control<InvoiceFormValues>;
  services: { id: number; name: string }[];
  heading?: string | null;
  showAddButton?: boolean;
}

export function InvoiceItemsSection({
  fields,
  append,
  remove,
  control,
  services,
  heading = "Items y servicios",
  showAddButton = true,
}: InvoiceItemsSectionProps) {
  const hasHeading = heading !== null;
  const showToolbar = hasHeading || showAddButton;

  return (
    <div className="space-y-3">
      {showToolbar ? (
        <div className={hasHeading ? "flex flex-wrap items-center justify-between gap-2" : "flex justify-end"}>
          {hasHeading ? <span className="text-sm font-semibold">{heading}</span> : null}
          {showAddButton ? (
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
          ) : null}
        </div>
      ) : null}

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
          <div className="min-w-0 lg:col-span-2">
            <FormField
              control={control}
              name={`items.${index}.quantity`}
              render={({ field: currentField }) => (
                <FormItem className="min-w-0">
                  <FormLabel className="text-xs">Cantidad</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      className="min-w-0 text-xs"
                      value={currentField.value || ""}
                      onChange={(event) =>
                        currentField.onChange(event.target.value ? Number(event.target.value) : 0)
                      }
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
          <div className="min-w-0 lg:col-span-2">
            <FormField
              control={control}
              name={`items.${index}.exempt`}
              render={({ field: currentField }) => (
                <FormItem className="min-w-0">
                  <FormLabel className="text-xs">Exento</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      className="min-w-0 text-xs"
                      value={currentField.value ?? ""}
                      onChange={(event) =>
                        currentField.onChange(event.target.value ? Number(event.target.value) : 0)
                      }
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
          <div className="min-w-0 lg:col-span-3">
            <FormField
              control={control}
              name={`items.${index}.total`}
              render={({ field: currentField }) => (
                <FormItem className="min-w-0">
                  <FormLabel className="text-xs">Total</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      className="min-w-0 text-xs"
                      value={currentField.value || ""}
                      onChange={(event) =>
                        currentField.onChange(event.target.value ? Number(event.target.value) : 0)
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