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
import { Textarea } from "@/shared/components/ui/textarea";

import {
  parseEstimateFormDate,
  type CaseOption,
  type ClientOption,
  type EstimateFormValues,
  type EstimateLockedFields,
  type LawyerOption,
  type SubjectOption,
} from "./estimate-form-schema";

interface EstimatePrimaryFieldsProps {
  control: Control<EstimateFormValues>;
  lawyers: LawyerOption[];
  clients: ClientOption[];
  subjects: SubjectOption[];
  cases: CaseOption[];
  lockedFields?: EstimateLockedFields;
}

export function EstimatePrimaryFields({
  control,
  lawyers,
  clients,
  subjects,
  cases,
  lockedFields,
}: EstimatePrimaryFieldsProps) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <FormField
          control={control}
          name="lawyer_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Abogado *</FormLabel>
              <Select onValueChange={(value) => field.onChange(Number(value))} value={field.value?.toString() ?? ""}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar..." />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {lawyers.map((lawyer) => (
                    <SelectItem key={lawyer.id} value={String(lawyer.id)}>
                      {lawyer.name}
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
          name="client_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cliente *</FormLabel>
              <Select
                onValueChange={(value) => field.onChange(Number(value))}
                value={field.value?.toString() ?? ""}
                disabled={lockedFields?.client_id}
              >
                <FormControl>
                  <SelectTrigger disabled={lockedFields?.client_id}>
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
          name="come_from_case"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Caso origen *</FormLabel>
              <Select
                onValueChange={(value) => field.onChange(Number(value))}
                value={field.value?.toString() ?? ""}
                disabled={lockedFields?.come_from_case}
              >
                <FormControl>
                  <SelectTrigger disabled={lockedFields?.come_from_case}>
                    <SelectValue placeholder="Seleccionar..." />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {cases.map((item) => (
                    <SelectItem key={item.id} value={String(item.id)}>
                      {item.code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <FormField
          control={control}
          name="subject_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Materia *</FormLabel>
              <Select onValueChange={(value) => field.onChange(Number(value))} value={field.value?.toString() ?? ""}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar..." />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {subjects.map((subject) => (
                    <SelectItem key={subject.id} value={String(subject.id)}>
                      {subject.name}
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
          name="currency"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tasa de cambio *</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.01"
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
          name="currency_date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Fecha de tasa *</FormLabel>
              <FormControl>
                <DatePicker
                  value={parseEstimateFormDate(field.value)}
                  onChange={(date) => field.onChange(date ? format(date, "yyyy-MM-dd") : "")}
                  placeholder="Seleccionar fecha"
                  className="h-9"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Descripción</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Descripción del presupuesto..."
                rows={3}
                {...field}
                value={field.value ?? ""}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}