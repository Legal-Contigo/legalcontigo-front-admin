"use client";

import * as React from "react";
import { format, parseISO } from "date-fns";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";
import { DatePicker } from "@/shared/components/ui/date-picker";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useServicesList } from "@/shared/hooks/use-services";
import type { CreateEstimateRequest } from "@/shared/lib/api/types";

// ─── Schema ───────────────────────────────────────────────────────────────────

const estimateItemSchema = z.object({
  service_id: z.number().optional(),
  service_name: z.string().optional(),
  quantity: z.number().min(0.01, "Cantidad requerida"),
  amount: z.number().min(0, "Monto requerido"),
  description: z.string().optional(),
});

const estimateFormSchema = z.object({
  lawyer_id: z.number({ message: "Abogado requerido" }),
  client_id: z.number({ message: "Cliente requerido" }),
  subject_id: z.number({ message: "Materia requerida" }),
  currency: z.number().min(0.01, "Tasa requerida"),
  currency_date: z.string().min(1, "Fecha de tasa requerida"),
  come_from_case: z.number({ message: "Caso origen requerido" }),
  description: z.string().optional(),
  items: z.array(estimateItemSchema).min(1, "Al menos un item requerido"),
});

type EstimateFormValues = z.infer<typeof estimateFormSchema>;

// ─── Props ────────────────────────────────────────────────────────────────────

interface LawyerOption { id: string | number; name: string }
interface ClientOption { id: string | number; name: string }
interface SubjectOption { id: number | string; name: string }
interface CaseOption { id: number | string; code: string }

interface CreateEstimateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateEstimateRequest) => void;
  isLoading?: boolean;
  lawyers: LawyerOption[];
  clients: ClientOption[];
  subjects: SubjectOption[];
  cases: CaseOption[];
  /** Pre-fill fields when opened from a case detail */
  defaults?: {
    lawyer_id?: number;
    client_id?: number;
    subject_id?: number;
    come_from_case?: number;
  };
  /** Fields that should be read-only (when opened from case detail) */
  lockedFields?: {
    client_id?: boolean;
    come_from_case?: boolean;
  };
}

function parseFormDate(value?: string | null) {
  if (!value) return undefined;
  const parsedDate = parseISO(value);
  return Number.isNaN(parsedDate.getTime()) ? undefined : parsedDate;
}

export function CreateEstimateDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
  lawyers,
  clients,
  subjects,
  cases,
  defaults,
  lockedFields,
}: CreateEstimateDialogProps) {
  const { data: servicesData } = useServicesList({ per_page: 100 });
  const services = Array.isArray(servicesData) ? servicesData : servicesData?.data ?? [];

  const form = useForm<EstimateFormValues>({
    resolver: zodResolver(estimateFormSchema),
    defaultValues: {
      lawyer_id: defaults?.lawyer_id ?? undefined,
      client_id: defaults?.client_id ?? undefined,
      subject_id: defaults?.subject_id ?? undefined,
      currency: 0,
      currency_date: new Date().toISOString().split("T")[0],
      come_from_case: defaults?.come_from_case ?? undefined,
      description: "",
      items: [{ service_id: undefined, service_name: "", quantity: 1, amount: 0, description: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const defaultFormValues = React.useMemo(() => ({
    lawyer_id: defaults?.lawyer_id ?? undefined,
    client_id: defaults?.client_id ?? undefined,
    subject_id: defaults?.subject_id ?? undefined,
    currency: 0,
    currency_date: new Date().toISOString().split("T")[0],
    come_from_case: defaults?.come_from_case ?? undefined,
    description: "",
    items: [{ service_id: undefined, service_name: "", quantity: 1, amount: 0, description: "" }] as EstimateFormValues["items"],
  }), [defaults]);

  // Reset when dialog closes; apply defaults when it opens
  React.useEffect(() => {
    if (open) {
      form.reset(defaultFormValues);
    }
  }, [open, form, defaultFormValues]);

  function handleFormSubmit(values: EstimateFormValues) {
    onSubmit({
      lawyer_id: values.lawyer_id,
      client_id: values.client_id,
      subject_id: values.subject_id,
      currency: values.currency,
      currency_date: values.currency_date,
      come_from_case: values.come_from_case,
      description: values.description ?? null,
      items: values.items.map((i) => ({
        service_id: i.service_id ?? null,
        service_name: i.service_name,
        quantity: i.quantity,
        amount: i.amount,
        description: i.description ?? null,
      })),
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="4xl" className="w-[calc(100vw-2rem)] max-h-[90vh] flex flex-col overflow-hidden p-0">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle>Nuevo Presupuesto</DialogTitle>
          <DialogDescription>
            Cree un presupuesto para servicios adicionales vinculado a un caso existente.
          </DialogDescription>
        </DialogHeader>
        <Separator />
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-4 overflow-x-hidden overflow-y-auto px-6 py-4">
              {/* Row 1: Abogado, Cliente, Caso Origen */}
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                <FormField control={form.control} name="lawyer_id" render={({ field }) => (
                  <FormItem className="min-w-0">
                    <FormLabel>Abogado *</FormLabel>
                    <Select onValueChange={(v) => field.onChange(Number(v))} value={field.value?.toString() ?? ""}>
                      <FormControl><SelectTrigger className="w-full min-w-0"><SelectValue placeholder="Seleccionar..." /></SelectTrigger></FormControl>
                      <SelectContent>{lawyers.map((l) => (
                        <SelectItem key={l.id} value={String(l.id)}>{l.name}</SelectItem>
                      ))}</SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="client_id" render={({ field }) => (
                  <FormItem className="min-w-0">
                    <FormLabel>Cliente *</FormLabel>
                    <Select onValueChange={(v) => field.onChange(Number(v))} value={field.value?.toString() ?? ""} disabled={lockedFields?.client_id}>
                      <FormControl><SelectTrigger className="w-full min-w-0" disabled={lockedFields?.client_id}><SelectValue placeholder="Seleccionar..." /></SelectTrigger></FormControl>
                      <SelectContent>{clients.map((c) => (
                        <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                      ))}</SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="come_from_case" render={({ field }) => (
                  <FormItem className="min-w-0">
                    <FormLabel>Caso Origen *</FormLabel>
                    <Select onValueChange={(v) => field.onChange(Number(v))} value={field.value?.toString() ?? ""} disabled={lockedFields?.come_from_case}>
                      <FormControl><SelectTrigger className="w-full min-w-0" disabled={lockedFields?.come_from_case}><SelectValue placeholder="Seleccionar..." /></SelectTrigger></FormControl>
                      <SelectContent>{cases.map((c) => (
                        <SelectItem key={c.id} value={String(c.id)}>{c.code}</SelectItem>
                      ))}</SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              {/* Row 2: Materia, Tasa, Fecha Tasa */}
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                <FormField control={form.control} name="subject_id" render={({ field }) => (
                  <FormItem className="min-w-0">
                    <FormLabel>Materia *</FormLabel>
                    <Select onValueChange={(v) => field.onChange(Number(v))} value={field.value?.toString() ?? ""}>
                      <FormControl><SelectTrigger className="w-full min-w-0"><SelectValue placeholder="Seleccionar..." /></SelectTrigger></FormControl>
                      <SelectContent>{subjects.map((s) => (
                        <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
                      ))}</SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="currency" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tasa de Cambio *</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="36.50" value={field.value || ""} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : 0)} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="currency_date" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha Tasa *</FormLabel>
                    <FormControl>
                      <DatePicker
                        value={parseFormDate(field.value)}
                        onChange={(date) => field.onChange(date ? format(date, "yyyy-MM-dd") : "")}
                        placeholder="Seleccionar fecha"
                        className="h-9"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              {/* Descripción */}
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Descripción del presupuesto..." rows={2} {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <Separator />

              {/* Items */}
              <ItemsSection fields={fields} append={append} remove={remove} control={form.control} services={services} setValue={form.setValue} />
            </div>

            <Separator />
            <DialogFooter className="px-6 py-4 sm:justify-end">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
              <Button type="submit" className="bg-petroleo hover:bg-petroleo/90" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Crear Presupuesto
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function ItemsSection({ fields, append, remove, control, services, setValue }: {
  fields: { id: string }[];
  append: (v: EstimateFormValues["items"][0]) => void;
  remove: (i: number) => void;
  control: ReturnType<typeof useForm<EstimateFormValues>>["control"];
  services: { id: number; name: string }[];
  setValue: ReturnType<typeof useForm<EstimateFormValues>>["setValue"];
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">Items / Servicios</span>
        <Button type="button" variant="outline" size="sm" onClick={() => append({ service_id: undefined, service_name: "", quantity: 1, amount: 0, description: "" })}>
          <Plus className="mr-1 h-3 w-3" /> Item
        </Button>
      </div>
      {fields.map((field, idx) => (
        <div key={field.id} className="grid grid-cols-1 gap-2 rounded-md border p-2 lg:grid-cols-12 lg:items-end">
          <div className="min-w-0 lg:col-span-4">
            <FormField control={control} name={`items.${idx}.service_id`} render={({ field: f }) => (
              <FormItem className="min-w-0">
                <FormLabel className="text-xs">Servicio</FormLabel>
                <Select onValueChange={(v) => {
                  const numVal = v ? Number(v) : undefined;
                  f.onChange(numVal);
                  const match = services.find((s) => s.id === numVal);
                  setValue(`items.${idx}.service_name`, match?.name ?? "");
                }} value={f.value?.toString() ?? ""}>
                  <FormControl><SelectTrigger className="h-8 w-full min-w-0 text-xs"><SelectValue placeholder="..." /></SelectTrigger></FormControl>
                  <SelectContent>{services.map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
                  ))}</SelectContent>
                </Select>
              </FormItem>
            )} />
          </div>
          <div className="lg:col-span-2">
            <FormField control={control} name={`items.${idx}.quantity`} render={({ field: f }) => (
              <FormItem><FormLabel className="text-xs">Cant.</FormLabel><FormControl>
                <Input type="number" className="h-8 text-xs" value={f.value || ""} onChange={(e) => f.onChange(e.target.value ? Number(e.target.value) : 0)} />
              </FormControl></FormItem>
            )} />
          </div>
          <div className="lg:col-span-3">
            <FormField control={control} name={`items.${idx}.amount`} render={({ field: f }) => (
              <FormItem><FormLabel className="text-xs">Monto</FormLabel><FormControl>
                <Input type="number" step="0.01" className="h-8 text-xs" value={f.value || ""} onChange={(e) => f.onChange(e.target.value ? Number(e.target.value) : 0)} />
              </FormControl></FormItem>
            )} />
          </div>
          <div className="lg:col-span-2">
            <FormField control={control} name={`items.${idx}.description`} render={({ field: f }) => (
              <FormItem><FormLabel className="text-xs">Desc.</FormLabel><FormControl>
                <Input className="h-8 text-xs" placeholder="Opcional" {...f} value={f.value ?? ""} />
              </FormControl></FormItem>
            )} />
          </div>
          <div className="flex justify-end lg:col-span-1 lg:justify-center">
            {fields.length > 1 && (
              <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => remove(idx)}><Trash2 className="h-3 w-3" /></Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
