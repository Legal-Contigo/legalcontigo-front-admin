"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format, parseISO } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Separator } from "@/shared/components/ui/separator";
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
import { Button } from "@/shared/components/ui/button";
import { DatePicker } from "@/shared/components/ui/date-picker";
import { Loader2, Shield, Check, ChevronsUpDown, Clock } from "lucide-react";
import { useLawyers } from "@/shared/hooks/use-lawyers";
import { useAvailabilities } from "@/shared/hooks/use-availabilities";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import type { ApiGuard } from "@/shared/lib/api/types";
import { cn } from "@/shared/lib/utils";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { Popover, PopoverTrigger } from "@/shared/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/shared/components/ui/command";

// ─── Schema ───────────────────────────────────────────────────────────────────

const guardFormSchema = z.object({
  lawyer_id: z.number({ message: "Seleccione un abogado" }),
  availability_id: z.string({ message: "Seleccione un turno de disponibilidad" }).min(1, "Seleccione un turno de disponibilidad"),
  sinceDate: z.date({ message: "Fecha de la guardia requerida" }),
  sinceTime: z.string().min(1, "Hora de inicio requerida"),
  untilDate: z.date({ message: "Fecha de fin requerida" }),
  untilTime: z.string().min(1, "Hora de fin requerida"),
});

import type { UseFormReturn } from "react-hook-form";

export type GuardFormValues = z.infer<typeof guardFormSchema>;

interface CreateGuardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (
    data: { lawyer_id: number; since: string; until: string },
    form: UseFormReturn<GuardFormValues>,
  ) => void | Promise<void>;
  isLoading?: boolean;
  guard?: ApiGuard | null;
}

function combineDateAndTime(date: Date, time: string): string {
  const [h, m] = time.split(":");
  const combined = new Date(date);
  combined.setHours(Number(h), Number(m), 0, 0);
  return format(combined, "yyyy-MM-dd HH:mm:ss");
}

function calculateUntilDate(sinceDate: Date, sinceTime: string, untilTime: string): Date {
  const [sH, sM] = sinceTime.split(":").map(Number);
  const [uH, uM] = untilTime.split(":").map(Number);
  const until = new Date(sinceDate);
  if (uH < sH || (uH === sH && uM <= sM)) {
    // Si la hora de fin es menor o igual que la de inicio, cruza la medianoche (ej. de 22:00 a 06:00 del día siguiente)
    until.setDate(until.getDate() + 1);
  }
  return until;
}

export function CreateGuardDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
  guard = null,
}: CreateGuardDialogProps) {
  const [lawyerSearch, setLawyerSearch] = React.useState("");
  const [comboboxOpen, setComboboxOpen] = React.useState(false);
  const debouncedLawyerSearch = useDebouncedValue(lawyerSearch, 300);

  const { data: lawyersData, isLoading: isLoadingLawyers } = useLawyers({
    per_page: 50,
    search: debouncedLawyerSearch.trim() || undefined,
  });
  const lawyers = lawyersData?.data ?? [];

  const { data: availData } = useAvailabilities({ per_page: 100 });
  const availabilities = availData?.data ?? [];

  const form = useForm<GuardFormValues>({
    resolver: zodResolver(guardFormSchema),
    defaultValues: {
      lawyer_id: undefined,
      availability_id: "",
      sinceDate: undefined,
      sinceTime: "",
      untilDate: undefined,
      untilTime: "",
    },
  });

  const sinceDate = form.watch("sinceDate");
  const sinceTime = form.watch("sinceTime");
  const untilDate = form.watch("untilDate");
  const untilTime = form.watch("untilTime");

  React.useEffect(() => {
    if (!open) {
      form.reset({
        lawyer_id: undefined,
        availability_id: "",
        sinceDate: undefined,
        sinceTime: "",
        untilDate: undefined,
        untilTime: "",
      });
      setLawyerSearch("");
      setComboboxOpen(false);
    } else if (guard && open) {
      const sinceD = parseISO(guard.since);
      const untilD = parseISO(guard.until);
      const sTime = guard.since.slice(11, 16);
      const uTime = guard.until.slice(11, 16);
      
      form.reset({
        lawyer_id: guard.lawyer_id,
        sinceDate: sinceD,
        sinceTime: sTime,
        untilDate: untilD,
        untilTime: uTime,
        availability_id: "",
      });

      // Intentar pre-seleccionar la disponibilidad correspondiente
      if (availabilities.length > 0) {
        const found = availabilities.find(
          (a) => a.since.slice(0, 5) === sTime && a.until.slice(0, 5) === uTime
        );
        if (found) {
          form.setValue("availability_id", String(found.id));
        }
      }
    }
  }, [open, guard?.id, form, availabilities.length]);

  function handleFormSubmit(values: GuardFormValues) {
    onSubmit(
      {
        lawyer_id: values.lawyer_id,
        since: combineDateAndTime(values.sinceDate, values.sinceTime),
        until: combineDateAndTime(values.untilDate, values.untilTime),
      },
      form,
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-petroleo/10">
              <Shield className="h-5 w-5 text-petroleo" />
            </div>
            <div>
              <DialogTitle className="text-lg">
                {guard ? "Editar Guardia" : "Nueva Guardia"}
              </DialogTitle>
              <DialogDescription className="text-xs">
                {guard ? "Actualice la guardia asignada al abogado" : "Asigne un turno de guardia a un abogado"}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Separator />

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <Form {...form}>
            <form
              id="create-guard-form"
              onSubmit={form.handleSubmit(handleFormSubmit)}
              className="space-y-4"
            >
            <FormField
              control={form.control}
              name="lawyer_id"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Abogado *</FormLabel>
                  <Popover open={comboboxOpen} onOpenChange={setComboboxOpen}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={comboboxOpen}
                          className={cn(
                            "w-full justify-between font-normal text-left h-10 px-3",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value
                            ? lawyers.find((l) => l.id === field.value)
                              ? (() => {
                                  const l = lawyers.find((l) => l.id === field.value);
                                  return `${l?.name} ${l?.last_name}`;
                                })()
                              : "Abogado seleccionado"
                            : "Seleccionar abogado"}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverPrimitive.Content className="bg-popover text-popover-foreground z-50 rounded-xl border border-border/50 shadow-2xl outline-none w-[var(--radix-popover-trigger-width)] p-0 overflow-hidden" align="start">
                      <Command shouldFilter={false}>
                        <CommandInput
                          placeholder="Buscar abogado..."
                          value={lawyerSearch}
                          onValueChange={setLawyerSearch}
                        />
                        <CommandList>
                          {isLoadingLawyers ? (
                            <div className="py-6 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              Buscando abogados...
                            </div>
                          ) : lawyers.length === 0 ? (
                            <CommandEmpty className="py-6 text-center text-xs text-muted-foreground">
                              No se encontraron abogados.
                            </CommandEmpty>
                          ) : (
                            <CommandGroup>
                              {lawyers.map((l) => (
                                <CommandItem
                                  key={l.id}
                                  value={String(l.id)}
                                  onSelect={() => {
                                    field.onChange(l.id);
                                    setComboboxOpen(false);
                                  }}
                                  className="flex items-center justify-between text-xs py-2 px-3 cursor-pointer hover:bg-muted/60 transition-colors"
                                >
                                  <span>{l.name} {l.last_name}</span>
                                  {field.value === l.id && (
                                    <Check className="h-3.5 w-3.5 text-petroleo shrink-0" />
                                  )}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          )}
                        </CommandList>
                      </Command>
                    </PopoverPrimitive.Content>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="availability_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Turno de Disponibilidad *</FormLabel>
                  <Select
                    onValueChange={(v) => {
                      field.onChange(v);
                      const selected = availabilities.find((a) => String(a.id) === v);
                      if (selected) {
                        const sTime = selected.since.slice(0, 5);
                        const uTime = selected.until.slice(0, 5);
                        form.setValue("sinceTime", sTime);
                        form.setValue("untilTime", uTime);
                        
                        const sDate = form.getValues("sinceDate");
                        if (sDate) {
                          form.setValue("untilDate", calculateUntilDate(sDate, sTime, uTime));
                        }
                      }
                    }}
                    value={field.value ?? ""}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione un turno de horario" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availabilities.map((a) => (
                        <SelectItem key={a.id} value={String(a.id)}>
                          {a.name} ({a.since.slice(0, 5)} – {a.until.slice(0, 5)})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="sinceDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Fecha de la Guardia *</FormLabel>
                  <FormControl>
                    <DatePicker
                      value={field.value}
                      onChange={(date) => {
                        field.onChange(date);
                        if (date) {
                          const sTime = form.getValues("sinceTime");
                          const uTime = form.getValues("untilTime");
                          if (sTime && uTime) {
                            form.setValue("untilDate", calculateUntilDate(date, sTime, uTime));
                          } else {
                            form.setValue("untilDate", date);
                          }
                        }
                      }}
                      placeholder="Seleccionar fecha"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Display premium read-only schedule summary to avoid user errors */}
            {sinceDate && sinceTime && untilTime && (
              <div className="rounded-lg border border-gold/30 bg-gold/5 dark:bg-gold/5 p-4 space-y-3 mt-4 transition-all duration-300 animate-in fade-in zoom-in-95">
                <div className="flex items-center gap-2 text-xs font-semibold text-petroleo dark:text-gold">
                  <Clock className="h-4 w-4 text-petroleo dark:text-gold" />
                  <span>Resumen del Horario Asignado</span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <span className="text-muted-foreground/80 block text-[10px] uppercase tracking-wider font-semibold">Inicio</span>
                    <span className="font-semibold text-foreground block">
                      {format(sinceDate, "dd/MM/yyyy")} a las <span className="tabular-nums font-bold">{sinceTime} hs</span>
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-muted-foreground/80 block text-[10px] uppercase tracking-wider font-semibold">Fin</span>
                    <span className="font-semibold text-foreground block">
                      {untilDate ? format(untilDate, "dd/MM/yyyy") : format(sinceDate, "dd/MM/yyyy")} a las <span className="tabular-nums font-bold">{untilTime} hs</span>
                    </span>
                  </div>
                </div>
              </div>
            )}

            </form>
          </Form>
        </div>

        <Separator />

        <div className="flex items-center justify-end gap-2 px-6 py-4">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form="create-guard-form"
            disabled={isLoading}
            className="bg-petroleo hover:bg-petroleo/90"
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {guard ? "Guardar Cambios" : "Crear Guardia"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
