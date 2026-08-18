"use client";

import * as React from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { Separator } from "@/shared/components/ui/separator";
import { Loader2 } from "lucide-react";
import { useServicesList } from "@/shared/hooks/use-services";
import type { CreateEstimateRequest } from "@/shared/lib/api/types";

import { EstimateItemsSection } from "./estimate-items-section";
import { EstimatePrimaryFields } from "./estimate-primary-fields";
import {
  buildCreateEstimatePayload,
  estimateFormSchema,
  getDefaultEstimateFormValues,
  type CaseOption,
  type ClientOption,
  type EstimateFormDefaults,
  type EstimateFormValues,
  type EstimateLockedFields,
  type LawyerOption,
  type SubjectOption,
} from "./estimate-form-schema";

import type { UseFormReturn } from "react-hook-form";

interface CreateEstimateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateEstimateRequest, form: UseFormReturn<EstimateFormValues>) => void | Promise<void>;
  isLoading?: boolean;
  lawyers: LawyerOption[];
  clients: ClientOption[];
  subjects: SubjectOption[];
  cases: CaseOption[];
  /** Pre-fill fields when opened from a case detail */
  defaults?: EstimateFormDefaults;
  /** Fields that should be read-only (when opened from case detail) */
  lockedFields?: EstimateLockedFields;
  title?: string;
  description?: string;
  submitLabel?: string;
}

export function CreateEstimateDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
  lawyers,
  clients,
  subjects,
  cases,
  defaults,
  lockedFields,
  title = "Nuevo Presupuesto",
  description = "Cree un presupuesto para servicios adicionales vinculado a un caso existente.",
  submitLabel = "Crear Presupuesto",
}: CreateEstimateDialogProps) {
  const { data: servicesData } = useServicesList({ per_page: 100 });
  const services = Array.isArray(servicesData) ? servicesData : servicesData?.data ?? [];

  const form = useForm<EstimateFormValues>({
    resolver: zodResolver(estimateFormSchema),
    defaultValues: getDefaultEstimateFormValues(defaults),
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const defaultFormValues = React.useMemo(
    () => getDefaultEstimateFormValues(defaults),
    [defaults],
  );

  // Reset when dialog closes; apply defaults when it opens
  React.useEffect(() => {
    if (open) {
      form.reset(defaultFormValues);
    }
  }, [open, form, defaultFormValues]);

  function handleFormSubmit(values: EstimateFormValues) {
    onSubmit(buildCreateEstimatePayload(values), form);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="4xl" className="w-[calc(100vw-2rem)] max-h-[90vh] flex flex-col overflow-hidden p-0">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Separator />
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-4 overflow-x-hidden overflow-y-auto px-6 py-4">
              <EstimatePrimaryFields
                control={form.control}
                lawyers={lawyers}
                clients={clients}
                subjects={subjects}
                cases={cases}
                lockedFields={lockedFields}
              />

              <Separator />

              <EstimateItemsSection
                fields={fields}
                append={append}
                remove={remove}
                control={form.control}
                services={services}
                setValue={form.setValue}
              />
            </div>

            <Separator />
            <DialogFooter className="px-6 py-4 sm:justify-end">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
              <Button type="submit" className="bg-petroleo hover:bg-petroleo/90" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {submitLabel}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
