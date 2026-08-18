"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";
import { TimePicker } from "@/shared/components/ui/time-picker";
import { Loader2, Clock } from "lucide-react";

import type { UseFormReturn } from "react-hook-form";

// ─── Schema ───────────────────────────────────────────────────────────────────

const availabilityFormSchema = z.object({
  name: z.string().min(2, "Nombre requerido"),
  since: z.string().min(1, "Hora de inicio requerida"),
  until: z.string().min(1, "Hora de fin requerida"),
  description: z.string().optional().nullable(),
});

export type AvailabilityFormValues = z.infer<typeof availabilityFormSchema>;

interface CreateAvailabilityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (
    data: AvailabilityFormValues,
    form: UseFormReturn<AvailabilityFormValues>,
  ) => void | Promise<void>;
  isLoading?: boolean;
}

export function CreateAvailabilityDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
}: CreateAvailabilityDialogProps) {
  const form = useForm<AvailabilityFormValues>({
    resolver: zodResolver(availabilityFormSchema),
    defaultValues: {
      name: "",
      since: "",
      until: "",
      description: "",
    },
  });

  React.useEffect(() => {
    if (!open) form.reset();
  }, [open, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-petroleo/10">
              <Clock className="h-5 w-5 text-petroleo" />
            </div>
            <div>
              <DialogTitle className="text-lg">Nueva Disponibilidad</DialogTitle>
              <DialogDescription className="text-xs">
                Defina un horario para asignar a los abogados
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Separator />

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <Form {...form}>
            <form
              id="create-availability-form"
              onSubmit={form.handleSubmit((values) => onSubmit(values, form))}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre *</FormLabel>
                    <FormControl>
                      <Input placeholder="Turno Mañana" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="since"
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
                <FormField
                  control={form.control}
                  name="until"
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

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Descripción del horario..."
                        rows={3}
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
            form="create-availability-form"
            disabled={isLoading}
            className="bg-petroleo hover:bg-petroleo/90"
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Crear Disponibilidad
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
