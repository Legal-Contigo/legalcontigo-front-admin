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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Button } from "@/shared/components/ui/button";
import { Loader2 } from "lucide-react";
import { useLawyers } from "@/shared/hooks/use-lawyers";

// ─── Schema ───────────────────────────────────────────────────────────────────

const guardFormSchema = z.object({
  lawyer_id: z.number({ message: "Seleccione un abogado" }),
  since: z.string().min(1, "Fecha de inicio requerida"),
  until: z.string().min(1, "Fecha de fin requerida"),
});

type GuardFormValues = z.infer<typeof guardFormSchema>;

interface CreateGuardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: GuardFormValues) => void;
  isLoading?: boolean;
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
      since: "",
      until: "",
    },
  });

  React.useEffect(() => {
    if (!open) form.reset();
  }, [open, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>Nueva Guardia</DialogTitle>
          <DialogDescription>
            Asigne un turno de guardia a un abogado.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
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
                    value={field.value?.toString()}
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

            <FormField
              control={form.control}
              name="since"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Desde *</FormLabel>
                  <FormControl>
                    <Input type="datetime-local" {...field} />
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
                  <FormLabel>Hasta *</FormLabel>
                  <FormControl>
                    <Input type="datetime-local" {...field} />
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
                disabled={isLoading}
                className="bg-petroleo hover:bg-petroleo/90"
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Crear Guardia
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
