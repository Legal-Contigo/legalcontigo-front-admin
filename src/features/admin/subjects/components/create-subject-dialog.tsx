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

// ─── Schema ───────────────────────────────────────────────────────────────────

const subjectFormSchema = z.object({
  name: z.string().min(2, "Nombre de materia requerido"),
});

import type { UseFormReturn } from "react-hook-form";

type SubjectFormValues = z.infer<typeof subjectFormSchema>;

interface CreateSubjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: SubjectFormValues, form: UseFormReturn<SubjectFormValues>) => void | Promise<void>;
  isLoading?: boolean;
  /** Si se pasa, el diálogo funciona en modo edición */
  editData?: { id: string; name: string } | null;
}

export function CreateSubjectDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
  editData,
}: CreateSubjectDialogProps) {
  const isEdit = !!editData;

  const form = useForm<SubjectFormValues>({
    resolver: zodResolver(subjectFormSchema),
    defaultValues: {
      name: "",
    },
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
          <DialogTitle>{isEdit ? "Editar Materia" : "Nueva Materia"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Modifique el nombre de la materia."
              : "Registre una nueva materia legal en el sistema."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => onSubmit(values, form))}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre de la Materia *</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Penal, Civil, Laboral..." {...field} />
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
                {isEdit ? "Guardar Cambios" : "Crear Materia"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
