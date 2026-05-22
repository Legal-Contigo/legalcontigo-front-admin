"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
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
import { TimePicker } from "@/shared/components/ui/time-picker";
import { Loader2, Shield } from "lucide-react";
import { useLawyers } from "@/shared/hooks/use-lawyers";

// ─── Schema ───────────────────────────────────────────────────────────────────

const guardFormSchema = z.object({
  lawyer_id: z.number({ message: "Seleccione un abogado" }),
  sinceDate: z.date({ message: "Fecha de inicio requerida" }),
  sinceTime: z.string().min(1, "Hora de inicio requerida"),
  untilDate: z.date({ message: "Fecha de fin requerida" }),
  untilTime: z.string().min(1, "Hora de fin requerida"),
});

type GuardFormValues = z.infer<typeof guardFormSchema>;

interface CreateGuardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { lawyer_id: number; since: string; until: string }) => void;
  isLoading?: boolean;
}

function combineDateAndTime(date: Date, time: string): string {
  const [h, m] = time.split(":");
  const combined = new Date(date);
  combined.setHours(Number(h), Number(m), 0, 0);
  return format(combined, "yyyy-MM-dd HH:mm:ss");
}

export function CreateGuardDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
}: CreateGuardDialogProps) {
  const { data: lawyersData } = useLawyers({ per_page: 100 });
  const lawyers = lawyersData?.data ?? [];

  const form = useForm<GuardFormValues>({
    resolver: zodResolver(guardFormSchema),
    defaultValues: {
      lawyer_id: undefined,
      sinceDate: undefined,
      sinceTime: "",
      untilDate: undefined,
      untilTime: "",
    },
  });

  React.useEffect(() => {
    if (!open) form.reset();
  }, [open, form]);

  function handleFormSubmit(values: GuardFormValues) {
    onSubmit({
      lawyer_id: values.lawyer_id,
      since: combineDateAndTime(values.sinceDate, values.sinceTime),
      until: combineDateAndTime(values.untilDate, values.untilTime),
    });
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
              <DialogTitle className="text-lg">Nueva Guardia</DialogTitle>
              <DialogDescription className="text-xs">
                Asigne un turno de guardia a un abogado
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
                <FormItem>
                  <FormLabel>Abogado *</FormLabel>
                  <Select
                    onValueChange={(v) => field.onChange(Number(v))}
                    value={field.value?.toString() ?? ""}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione un abogado" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {lawyers.map((l) => (
                        <SelectItem key={l.id} value={String(l.id)}>
                          {l.name} {l.last_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="sinceDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha Inicio *</FormLabel>
                    <FormControl>
                      <DatePicker
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Seleccionar fecha"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="sinceTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hora Inicio *</FormLabel>
                    <FormControl>
                      <TimePicker
                        value={field.value}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="untilDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha Fin *</FormLabel>
                    <FormControl>
                      <DatePicker
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Seleccionar fecha"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="untilTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hora Fin *</FormLabel>
                    <FormControl>
                      <TimePicker
                        value={field.value}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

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
            Crear Guardia
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
