"use client";

import * as React from "react";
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
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useServicesList } from "@/shared/hooks/use-services";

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

interface LawyerOption {
  id: string | number;
  name: string;
}

interface ClientOption {
  id: string | number;
  name: string;
}

interface SubjectOption {
  id: number | string;
  name: string;
}

interface CaseOption {
  id: number | string;
  code: string;
}

interface CreateEstimateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: EstimateFormValues) => void;
  isLoading?: boolean;
  lawyers: LawyerOption[];
  clients: ClientOption[];
  subjects: SubjectOption[];
  cases: CaseOption[];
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
}: CreateEstimateDialogProps) {
  const { data: servicesData } = useServicesList({ per_page: 100 });
  const services = Array.isArray(servicesData) ? servicesData : servicesData?.data ?? [];

  const form = useForm<EstimateFormValues>({
    resolver: zodResolver(estimateFormSchema),
    defaultValues: {
      lawyer_id: undefined,
      client_id: undefined,
      subject_id: undefined,
      currency: 0,
      currency_date: "",
      come_from_case: undefined,
      description: "",
      items: [{ service_id: undefined, service_name: "", quantity: 1, amount: 0, description: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  React.useEffect(() => {
    if (!open) {
      form.reset();
    }
  }, [open, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[640px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nuevo Presupuesto</DialogTitle>
          <DialogDescription>
            Cree un presupuesto para servicios adicionales vinculado a un caso existente.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="lawyer_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Abogado *</FormLabel>
                    <Select onValueChange={(v) => field.onChange(Number(v))} value={field.value?.toString() ?? ""}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {lawyers.map((l) => (
                          <SelectItem key={l.id} value={String(l.id)}>{l.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="client_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cliente *</FormLabel>
                    <Select onValueChange={(v) => field.onChange(Number(v))} value={field.value?.toString() ?? ""}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {clients.map((c) => (
                          <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="subject_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Materia *</FormLabel>
                    <Select onValueChange={(v) => field.onChange(Number(v))} value={field.value?.toString() ?? ""}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {subjects.map((s) => (
                          <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="come_from_case"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Caso Origen *</FormLabel>
                    <Select onValueChange={(v) => field.onChange(Number(v))} value={field.value?.toString() ?? ""}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {cases.map((c) => (
                          <SelectItem key={c.id} value={String(c.id)}>{c.code}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="currency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tasa de Cambio *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="currency_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha Tasa *</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Descripción del presupuesto..." rows={2} {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Items */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <FormLabel className="text-sm font-semibold">Items / Servicios</FormLabel>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append({ service_id: undefined, service_name: "", quantity: 1, amount: 0, description: "" })}
                >
                  <Plus className="mr-1 h-3 w-3" /> Agregar
                </Button>
              </div>
              {fields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-12 gap-2 items-end rounded-md border p-3">
                  <div className="col-span-4">
                    <FormField
                      control={form.control}
                      name={`items.${index}.service_id`}
                      render={({ field: f }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Servicio</FormLabel>
                          <Select
                            onValueChange={(v) => f.onChange(v ? Number(v) : undefined)}
                            value={f.value?.toString() ?? ""}
                          >
                            <FormControl>
                              <SelectTrigger className="h-8 text-xs">
                                <SelectValue placeholder="Seleccionar..." />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {services.map((s) => (
                                <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="col-span-2">
                    <FormField
                      control={form.control}
                      name={`items.${index}.quantity`}
                      render={({ field: f }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Cant.</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              className="h-8 text-xs"
                              value={f.value || ""}
                              onChange={(e) => f.onChange(e.target.value ? Number(e.target.value) : 0)}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="col-span-3">
                    <FormField
                      control={form.control}
                      name={`items.${index}.amount`}
                      render={({ field: f }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Monto</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.01"
                              className="h-8 text-xs"
                              value={f.value || ""}
                              onChange={(e) => f.onChange(e.target.value ? Number(e.target.value) : 0)}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="col-span-2">
                    <FormField
                      control={form.control}
                      name={`items.${index}.description`}
                      render={({ field: f }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Desc.</FormLabel>
                          <FormControl>
                            <Input className="h-8 text-xs" placeholder="Opcional" {...f} value={f.value ?? ""} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="col-span-1 flex justify-center">
                    {fields.length > 1 && (
                      <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => remove(index)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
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
