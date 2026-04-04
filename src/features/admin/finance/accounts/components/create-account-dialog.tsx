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
import { Loader2 } from "lucide-react";
import { useBanksList } from "@/shared/hooks/use-banks";

const accountFormSchema = z.object({
  name: z.string().min(2, "Nombre requerido"),
  type: z.enum(["caja", "banco"], { message: "Seleccione un tipo" }),
  nro_account: z.string().min(1, "Número de cuenta requerido"),
  bank_id: z.number().optional(),
  description: z.string().optional(),
});

type AccountFormValues = z.infer<typeof accountFormSchema>;

interface CreateAccountDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: AccountFormValues) => void;
  isLoading?: boolean;
  editData?: {
    id: number;
    name: string;
    type: "caja" | "banco";
    nro_account: string;
    bank_id?: number | null;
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
    defaultValues: { name: "", type: "banco", nro_account: "", bank_id: undefined, description: "" },
  });

  React.useEffect(() => {
    if (open && editData) {
      form.reset({
        name: editData.name,
        type: editData.type,
        nro_account: editData.nro_account,
        bank_id: editData.bank_id ?? undefined,
        description: editData.description ?? "",
      });
    } else if (!open) {
      form.reset({ name: "", type: "banco", nro_account: "", bank_id: undefined, description: "" });
    }
  }, [open, editData, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Editar Cuenta" : "Nueva Cuenta"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Modifique los datos de la cuenta."
              : "Registre una nueva cuenta bancaria o caja."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre *</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Cuenta Principal" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="banco">Banco</SelectItem>
                        <SelectItem value="caja">Caja</SelectItem>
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
                    <FormLabel>Banco</FormLabel>
                    <Select
                      onValueChange={(v) => field.onChange(v ? Number(v) : null)}
                      value={field.value?.toString() ?? ""}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Opcional..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {banks.map((b) => (
                          <SelectItem key={b.id} value={String(b.id)}>
                            {b.name}
                          </SelectItem>
                        ))}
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
                  <FormLabel>N\u00famero de Cuenta *</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: 0134-0001-00-0012345678" {...field} />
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
                  <FormLabel>Descripci\u00f3n</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Descripci\u00f3n opcional..."
                      rows={2}
                      {...field}
                      value={field.value ?? ""}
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
