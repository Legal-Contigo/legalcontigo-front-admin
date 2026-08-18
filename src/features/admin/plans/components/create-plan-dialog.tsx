"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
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
import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";
import { Loader2 } from "lucide-react";

import type { UseFormReturn } from "react-hook-form";

// ─── Schema ───────────────────────────────────────────────────────────────────

const planFormSchema = z.object({
  name: z.string().min(2, "Nombre requerido"),
  price: z.string().min(1, "Precio requerido"),
  duration: z.string().min(1, "Duración requerida"),
  minutes_limit: z.string().min(1, "Límite de minutos requerido"),
});

export type PlanFormValues = z.infer<typeof planFormSchema>;

interface CreatePlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (
    data: { name: string; price: number; duration: number; minutes_limit: number },
    form: UseFormReturn<PlanFormValues>,
  ) => void | Promise<void>;
  isLoading?: boolean;
}

export function CreatePlanDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
}: CreatePlanDialogProps) {
  const form = useForm<PlanFormValues>({
    resolver: zodResolver(planFormSchema),
    defaultValues: {
      name: "",
      price: "",
      duration: "",
      minutes_limit: "60",
    },
  });

  React.useEffect(() => {
    if (!open) form.reset({
      name: "",
      price: "",
      duration: "",
      minutes_limit: "60",
    });
  }, [open, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>Nuevo Plan</DialogTitle>
          <DialogDescription>
            Registre un nuevo plan de suscripción en la plataforma.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) =>
              onSubmit(
                {
                  name: values.name,
                  price: parseFloat(values.price),
                  duration: parseInt(values.duration, 10),
                  minutes_limit: parseInt(values.minutes_limit, 10),
                },
                form,
              )
            )}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del Plan *</FormLabel>
                  <FormControl>
                    <Input placeholder="Plan Premium" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Precio ($) *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="29.99"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duración (días) *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="30"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="minutes_limit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Límite de Minutos de Llamada *</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="60"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="bg-petroleo hover:bg-petroleo/90"
                disabled={isLoading}
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Crear Plan
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
