"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";
import { Loader2 } from "lucide-react";
import { useBanksList } from "@/shared/hooks/use-banks";

import {
  ACCOUNT_TYPE_OPTIONS,
  isBankRequired,
  normalizeAccountType,
  accountFormSchema,
  type AccountFormValues,
} from "../lib/account-form-schema";

import type { UseFormReturn } from "react-hook-form";

interface CreateAccountDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: AccountFormValues, form: UseFormReturn<AccountFormValues>) => void | Promise<void>;
  isLoading?: boolean;
  editData?: {
    id: number;
    name: string;
    type: string;
    nro_account: string;
    bank_id?: number | null;
    currency_id?: number | null;
    status?: string | null;
    description?: string | null;
  } | null;
}

export function CreateAccountDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
  editData,
}: CreateAccountDialogProps) {
  const isEdit = !!editData;
  const { data: banksData } = useBanksList();
  const banks = Array.isArray(banksData) ? banksData : banksData?.data ?? [];

  const form = useForm<AccountFormValues>({
    resolver: zodResolver(accountFormSchema),
    defaultValues: {
      name: "",
      type: "BANCARIA",
      nro_account: "",
      bank_id: undefined,
      currency_id: 1,
      status: "Activa",
      description: "",
    },
  });
  const selectedType = useWatch({ control: form.control, name: "type" }) ?? "BANCARIA";
  const bankRequired = isBankRequired(selectedType);

  React.useEffect(() => {
    if (open && editData) {
      form.reset({
        name: editData.name,
        type: normalizeAccountType(editData.type),
        nro_account: editData.nro_account,
        bank_id: editData.bank_id ?? undefined,
        currency_id: editData.currency_id ?? 1,
        status: (editData.status as "Activa" | "Inactiva") ?? "Activa",
        description: editData.description ?? "",
      });
    } else if (!open) {
      form.reset({
        name: "",
        type: "BANCARIA",
        nro_account: "",
        bank_id: undefined,
        currency_id: 1,
        status: "Activa",
        description: "",
      });
    }
  }, [open, editData, form]);

  React.useEffect(() => {
    if (!bankRequired) {
      form.setValue("bank_id", null);
    }
  }, [form, bankRequired]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-2rem)] max-w-140 max-h-[90vh] flex flex-col overflow-hidden p-0">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle>{isEdit ? "Editar Cuenta" : "Nueva Cuenta"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Modifique los datos de la cuenta."
              : "Registre una nueva cuenta bancaria, caja o método de tesorería."}
          </DialogDescription>
        </DialogHeader>
        <Separator />
        <Form {...form}>
          <form onSubmit={form.handleSubmit((values) => onSubmit(values, form))} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre *</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: Cuenta Principal Banesco" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value ?? ""}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar tipo..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {ACCOUNT_TYPE_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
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
                  name="currency_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Moneda *</FormLabel>
                      <Select
                        onValueChange={(val) => field.onChange(val ? Number(val) : 1)}
                        value={field.value?.toString() ?? "1"}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Moneda" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1">Bs. (VES)</SelectItem>
                          <SelectItem value="2">$ (USD)</SelectItem>
                          <SelectItem value="3">USDT (Cripto)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="bank_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Banco {bankRequired ? "*" : "(N/A)"}</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(value ? Number(value) : null)}
                        value={field.value ? String(field.value) : ""}
                        disabled={!bankRequired}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={bankRequired ? "Seleccionar banco..." : "No aplica"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {banks.map((bank) => (
                            <SelectItem key={bank.id} value={String(bank.id)}>
                              {bank.name}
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
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estado</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value ?? "Activa"}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Estado" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Activa">Activa</SelectItem>
                          <SelectItem value="Inactiva">Inactiva</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="nro_account"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Número de Cuenta {selectedType === "BANCARIA" ? "*" : "(opcional)"}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={
                          selectedType === "BANCARIA"
                            ? "Ej: 0134-0001-00-0012345678"
                            : "Opcional..."
                        }
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Descripción opcional..."
                        rows={4}
                        className="resize-none"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Separator />
            <DialogFooter className="px-6 py-4 sm:justify-end">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-petroleo hover:bg-petroleo/90" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEdit ? "Guardar Cambios" : "Crear Cuenta"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
