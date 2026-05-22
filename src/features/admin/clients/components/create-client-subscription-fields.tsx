"use client";

import { CreditCard } from "lucide-react";
import { useWatch, type UseFormReturn } from "react-hook-form";

import {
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
import type { ApiPlan } from "@/shared/lib/api/types";

import type { ClientFormValues } from "./create-client-form-schema";

interface CreateClientSubscriptionFieldsProps {
  form: UseFormReturn<ClientFormValues>;
  plans: ApiPlan[];
}

export function CreateClientSubscriptionFields({
  form,
  plans,
}: CreateClientSubscriptionFieldsProps) {
  const selectedPlanId = useWatch({ control: form.control, name: "plan_id" });
  const selectedPlan = plans.find((plan) => Number(plan.id) === selectedPlanId);

  return (
    <div className="space-y-4 rounded-lg border border-border/60 bg-muted/30 p-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <CreditCard className="h-4 w-4" />
          Suscripción inicial
        </div>
        <p className="text-sm text-muted-foreground">
          Seleccione el plan que se asignará al cliente al momento del alta.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <FormField
          control={form.control}
          name="plan_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Plan *</FormLabel>
              <Select
                onValueChange={(value) => {
                  const planId = Number(value);
                  field.onChange(planId);

                  const plan = plans.find(
                    (candidate) => Number(candidate.id) === planId,
                  );

                  if (!plan) {
                    return;
                  }

                  const nextAmount = Number(plan.price);
                  const nextMonths = Number(plan.duration);

                  if (!Number.isNaN(nextAmount)) {
                    form.setValue("subscription_amount", nextAmount, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }

                  if (!Number.isNaN(nextMonths) && nextMonths > 0) {
                    form.setValue("months", nextMonths, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }
                }}
                value={field.value != null ? String(field.value) : ""}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar plan" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {plans.map((plan) => (
                    <SelectItem key={plan.id} value={String(plan.id)}>
                      {plan.name}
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
          name="subscription_amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Monto suscripción (Bs.) *</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={field.value ?? ""}
                  onChange={(event) =>
                    field.onChange(
                      event.target.value ? Number(event.target.value) : 0,
                    )
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="months"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Meses *</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="1"
                  value={field.value ?? ""}
                  onChange={(event) =>
                    field.onChange(
                      event.target.value ? Number(event.target.value) : 1,
                    )
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <p className="text-sm text-muted-foreground">
        {selectedPlan
          ? `Precio base Bs. ${selectedPlan.price} · ${selectedPlan.duration} mes(es)`
          : "Al seleccionar un plan se precargan el monto y la duración."}
      </p>
    </div>
  );
}