"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Settings2 } from "lucide-react";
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
import { Button } from "@/shared/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Textarea } from "@/shared/components/ui/textarea";
import type { ApiSubject } from "@/shared/lib/api/types";
import type { Priority } from "@/shared/lib/types";

const settingsFormSchema = z.object({
  subjectId: z.string().default(""),
  priority: z.enum(["baja", "media", "alta"]),
  description: z.string().trim().max(1000, "Máximo 1000 caracteres.").default(""),
});

export type CaseDetailSettingsFormValues = z.infer<typeof settingsFormSchema>;

interface CaseDetailSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialSubjectId: string;
  subjects: ApiSubject[];
  initialPriority: Priority;
  initialDescription: string;
  isPending?: boolean;
  onSubmit: (values: CaseDetailSettingsFormValues) => Promise<boolean>;
}

export function CaseDetailSettingsDialog({
  open,
  onOpenChange,
  initialSubjectId,
  subjects,
  initialPriority,
  initialDescription,
  isPending = false,
  onSubmit,
}: CaseDetailSettingsDialogProps) {
  const form = useForm<CaseDetailSettingsFormValues>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: {
      subjectId: initialSubjectId,
      priority: initialPriority,
      description: initialDescription,
    },
  });

  React.useEffect(() => {
    form.reset({
      subjectId: initialSubjectId,
      priority: initialPriority,
      description: initialDescription,
    });
  }, [form, initialDescription, initialPriority, initialSubjectId, open]);

  async function handleFormSubmit(values: CaseDetailSettingsFormValues) {
    const success = await onSubmit(values);
    if (success) {
      onOpenChange(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[620px]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-petroleo/10 text-petroleo">
              <Settings2 className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle>Ajustes del caso</DialogTitle>
              <DialogDescription>
                Edite materia, prioridad y descripción sin usar paneles colapsables.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="subjectId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Materia</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || undefined}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Seleccione una materia" />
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
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prioridad</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Seleccione prioridad" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="baja">Baja</SelectItem>
                        <SelectItem value="media">Media</SelectItem>
                        <SelectItem value="alta">Alta</SelectItem>
                      </SelectContent>
                    </Select>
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
                      {...field}
                      placeholder="Detalle operativo del caso"
                      rows={6}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending} className="bg-petroleo hover:bg-petroleo/90">
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Settings2 className="mr-2 h-4 w-4" />}
                Guardar ajustes
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}