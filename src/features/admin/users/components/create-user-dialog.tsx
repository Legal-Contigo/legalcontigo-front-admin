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
import { Form } from "@/shared/components/ui/form";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";
import { Loader2, UserCog } from "lucide-react";
import {
  basePersonFormSchema,
  passwordConfirmationRefinement,
  BASE_PERSON_DEFAULTS,
} from "@/features/admin/shared/components/shared-form-schema";
import {
  NameFieldsGroup,
  DocumentFieldsGroup,
  PhoneFieldsGroup,
  PersonalDataFieldsGroup,
  CredentialsFieldsGroup,
} from "@/features/admin/shared/components/shared-form-fields";

// ─── Schema ───────────────────────────────────────────────────────────────────

const userFormSchema = basePersonFormSchema.refine(
  passwordConfirmationRefinement.validate,
  {
    message: passwordConfirmationRefinement.message,
    path: passwordConfirmationRefinement.path,
  },
);

import type { UseFormReturn } from "react-hook-form";

export type UserFormValues = z.infer<typeof userFormSchema>;

interface CreateUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: UserFormValues, form: UseFormReturn<UserFormValues>) => void | Promise<void>;
  isLoading?: boolean;
}

export function CreateUserDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
}: CreateUserDialogProps) {
  const form = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: { ...BASE_PERSON_DEFAULTS },
  });

  React.useEffect(() => {
    if (!open) form.reset();
  }, [open, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-petroleo/10">
              <UserCog className="h-5 w-5 text-petroleo" />
            </div>
            <div>
              <DialogTitle className="text-lg">Nuevo Usuario</DialogTitle>
              <DialogDescription className="text-xs">
                Registre un nuevo usuario en la plataforma
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Separator />

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <Form {...form}>
            <form
              id="create-user-form"
              onSubmit={form.handleSubmit((values) => onSubmit(values, form))}
              className="space-y-5"
            >
              <NameFieldsGroup form={form} />
              <DocumentFieldsGroup form={form} />
              <PhoneFieldsGroup form={form} />
              <PersonalDataFieldsGroup form={form} />
              <CredentialsFieldsGroup form={form} emailPlaceholder="usuario@email.com" />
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
            form="create-user-form"
            disabled={isLoading}
            className="bg-petroleo hover:bg-petroleo/90"
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Crear Usuario
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
