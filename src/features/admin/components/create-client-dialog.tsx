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
import { Form } from "@/shared/components/ui/form";
import { Button } from "@/shared/components/ui/button";
import { Loader2 } from "lucide-react";
import {
  basePersonFormSchema,
  passwordConfirmationRefinement,
  BASE_PERSON_DEFAULTS,
} from "./shared-form-schema";
import {
  NameFieldsGroup,
  DocumentFieldsGroup,
  PhoneFieldsGroup,
  PersonalDataFieldsGroup,
  CredentialsFieldsGroup,
} from "./shared-form-fields";

// ─── Schema ───────────────────────────────────────────────────────────────────

const clientFormSchema = basePersonFormSchema.refine(
  passwordConfirmationRefinement.validate,
  {
    message: passwordConfirmationRefinement.message,
    path: passwordConfirmationRefinement.path,
  },
);

type ClientFormValues = z.infer<typeof clientFormSchema>;

interface CreateClientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: ClientFormValues) => void;
  isLoading?: boolean;
}

export function CreateClientDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
}: CreateClientDialogProps) {
  const form = useForm<ClientFormValues>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: { ...BASE_PERSON_DEFAULTS },
  });

  React.useEffect(() => {
    if (!open) form.reset();
  }, [open, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nuevo Cliente</DialogTitle>
          <DialogDescription>
            Complete los datos del nuevo cliente. Todos los campos marcados son
            obligatorios.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <NameFieldsGroup form={form} />
            <DocumentFieldsGroup form={form} />
            <PhoneFieldsGroup form={form} />
            <PersonalDataFieldsGroup form={form} />
            <CredentialsFieldsGroup form={form} emailPlaceholder="juan@email.com" />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading} className="bg-petroleo hover:bg-petroleo/90">
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Crear Cliente
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
