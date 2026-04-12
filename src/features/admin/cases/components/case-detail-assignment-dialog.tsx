"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, UserCheck } from "lucide-react";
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
  FormDescription,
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
import type { LawyerOption } from "@/shared/hooks/use-api-lawyer-options";

const assignmentFormSchema = z.object({
  lawyerId: z.string().min(1, "Seleccione un abogado."),
  observations: z.string().trim().max(500, "Máximo 500 caracteres.").default(""),
});

export type CaseDetailAssignmentFormValues = z.infer<typeof assignmentFormSchema>;

interface CaseDetailAssignmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentLawyerName: string | null;
  initialLawyerId: string;
  lawyers: LawyerOption[];
  lawyersLoading: boolean;
  isPending?: boolean;
  onSubmit: (values: CaseDetailAssignmentFormValues) => Promise<boolean>;
}

export function CaseDetailAssignmentDialog({
  open,
  onOpenChange,
  currentLawyerName,
  initialLawyerId,
  lawyers,
  lawyersLoading,
  isPending = false,
  onSubmit,
}: CaseDetailAssignmentDialogProps) {
  const isChange = !!currentLawyerName;

  const form = useForm<CaseDetailAssignmentFormValues>({
    resolver: zodResolver(assignmentFormSchema),
    defaultValues: {
      lawyerId: initialLawyerId,
      observations: "",
    },
  });

  React.useEffect(() => {
    form.reset({
      lawyerId: initialLawyerId,
      observations: "",
    });
  }, [form, initialLawyerId, open]);

  async function handleFormSubmit(values: CaseDetailAssignmentFormValues) {
    const success = await onSubmit(values);
    if (success) {
      onOpenChange(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10 text-info">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle>{isChange ? "Cambiar abogado" : "Asignar abogado"}</DialogTitle>
              <DialogDescription>
                {isChange
                  ? "Actualice la asignación del caso desde un modal contextual."
                  : "Asigne un abogado al caso desde esta vista."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="rounded-lg border border-border/50 bg-muted/30 px-3 py-2.5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Abogado actual</p>
          <p className="mt-1 text-sm font-semibold text-foreground">{currentLawyerName ?? "Sin asignar"}</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="lawyerId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Abogado *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || undefined}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue
                          placeholder={lawyersLoading ? "Cargando abogados..." : "Seleccione un abogado"}
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {lawyers.map((lawyer) => (
                        <SelectItem key={lawyer.id} value={lawyer.id}>
                          {lawyer.isOnDuty ? `${lawyer.name} · En guardia` : lawyer.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Los abogados con guardia activa aparecen marcados dentro del selector.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="observations"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Observaciones</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Notas internas sobre la asignación"
                      rows={4}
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
              <Button type="submit" disabled={isPending || lawyersLoading} className="bg-petroleo hover:bg-petroleo/90">
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserCheck className="mr-2 h-4 w-4" />}
                {isChange ? "Guardar abogado" : "Asignar abogado"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}