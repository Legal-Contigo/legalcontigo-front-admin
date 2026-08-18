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

const paymentMethodFormSchema = z.object({
  name: z.string().min(2, "Nombre del método requerido"),
});

import type { UseFormReturn } from "react-hook-form";

export type PaymentMethodFormValues = z.infer<typeof paymentMethodFormSchema>;

interface CreatePaymentMethodDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: PaymentMethodFormValues, form: UseFormReturn<PaymentMethodFormValues>) => void | Promise<void>;
  isLoading?: boolean;
  editData?: { id: number; name: string } | null;
}

export function CreatePaymentMethodDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
  editData,
}: CreatePaymentMethodDialogProps) {
  const isEdit = !!editData;

  const form = useForm<PaymentMethodFormValues>({
    resolver: zodResolver(paymentMethodFormSchema),
    defaultValues: { name: "" },
  });

  React.useEffect(() => {
    if (open && editData) {
      form.reset({ name: editData.name });
    } else if (!open) {
      form.reset({ name: "" });
    }
  }, [open, editData, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Editar Método de Pago" : "Nuevo Método de Pago"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Modifique el nombre del método de pago."
              : "Registre un nuevo método de pago en el sistema."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((values) => onSubmit(values, form))} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre *</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Transferencia, Zelle, Pago Móvil..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-petroleo hover:bg-petroleo/90" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEdit ? "Guardar Cambios" : "Crear Método"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
