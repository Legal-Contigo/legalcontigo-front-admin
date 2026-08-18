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

const bankFormSchema = z.object({
  name: z.string().min(2, "Nombre del banco requerido"),
  code: z.string().min(1, "Código requerido").max(10, "Máximo 10 caracteres"),
});

import type { UseFormReturn } from "react-hook-form";

export type BankFormValues = z.infer<typeof bankFormSchema>;

interface CreateBankDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: BankFormValues, form: UseFormReturn<BankFormValues>) => void | Promise<void>;
  isLoading?: boolean;
  editData?: { id: number; name: string; code: string } | null;
}

export function CreateBankDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
  editData,
}: CreateBankDialogProps) {
  const isEdit = !!editData;

  const form = useForm<BankFormValues>({
    resolver: zodResolver(bankFormSchema),
    defaultValues: { name: "", code: "" },
  });

  React.useEffect(() => {
    if (open && editData) {
      form.reset({ name: editData.name, code: editData.code });
    } else if (!open) {
      form.reset({ name: "", code: "" });
    }
  }, [open, editData, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Editar Banco" : "Nuevo Banco"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Modifique los datos del banco."
              : "Registre un nuevo banco en el sistema."}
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
                    <Input placeholder="Ej: Banesco, Mercantil..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Código *</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: 0134" maxLength={10} {...field} />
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
                {isEdit ? "Guardar Cambios" : "Crear Banco"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
