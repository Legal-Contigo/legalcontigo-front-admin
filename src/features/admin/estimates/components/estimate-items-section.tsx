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

import type { EstimateFormValues } from "./estimate-form-schema";

interface EstimateItemsSectionProps {
  fields: { id: string }[];
  append: (value: EstimateFormValues["items"][0]) => void;
  remove: (index: number) => void;
  control: Control<EstimateFormValues>;
  services: { id: number; name: string }[];
  setValue: UseFormSetValue<EstimateFormValues>;
}

export function EstimateItemsSection({
  fields,
  append,
  remove,
  control,
  services,
  setValue,
}: EstimateItemsSectionProps) {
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
              service_id: undefined,
              service_name: "",
              quantity: 1,
              amount: 0,
              description: "",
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
                <FormItem>
                  <FormLabel className="text-xs">Servicio</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      const numericValue = value ? Number(value) : undefined;
                      currentField.onChange(numericValue);
                      const match = services.find((service) => service.id === numericValue);
                      setValue(`items.${index}.service_name`, match?.name ?? "");
                    }}
                    value={currentField.value?.toString() ?? ""}
                  >
                    <FormControl>
                      <SelectTrigger className="text-xs">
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
                      onChange={(event) => currentField.onChange(event.target.value ? Number(event.target.value) : 0)}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
          <div className="lg:col-span-3">
            <FormField
              control={control}
              name={`items.${index}.amount`}
              render={({ field: currentField }) => (
                <FormItem>
                  <FormLabel className="text-xs">Monto</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      className="text-xs"
                      value={currentField.value || ""}
                      onChange={(event) => currentField.onChange(event.target.value ? Number(event.target.value) : 0)}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
          <div className="lg:col-span-2">
            <FormField
              control={control}
              name={`items.${index}.description`}
              render={({ field: currentField }) => (
                <FormItem>
                  <FormLabel className="text-xs">Desc.</FormLabel>
                  <FormControl>
                    <Input
                      className="text-xs"
                      placeholder="Opcional"
                      {...currentField}
                      value={currentField.value ?? ""}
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