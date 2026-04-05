"use client";

import * as React from "react";
import { CreditCard } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { GenericDataTable } from "@/shared/components/generic-data-table";
import { getPaymentMethodColumns } from "@/features/admin/finance/payment-methods/components/payment-methods-table";
import {
  usePaymentMethodsList,
  useDeletePaymentMethod,
} from "@/shared/hooks/use-payment-methods";
import type { ApiPaymentMethod } from "@/shared/lib/api/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";

export default function AdminPaymentMethodsPage() {
  const [deleteTarget, setDeleteTarget] = React.useState<ApiPaymentMethod | null>(null);

  const { data, isLoading } = usePaymentMethodsList();
  const deleteMutation = useDeletePaymentMethod();

  const methods = Array.isArray(data) ? data : data?.data ?? [];
  const total = Array.isArray(data) ? data.length : data?.total ?? 0;

  const columns = React.useMemo(
    () =>
      getPaymentMethodColumns({
        onDelete: (method) => setDeleteTarget(method),
      }),
    [],
  );

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Método de pago eliminado exitosamente");
        setDeleteTarget(null);
      },
      onError: () => {
        toast.error("Error al eliminar el método de pago");
      },
    });
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-petroleo/10">
          <CreditCard className="h-4 w-4 sm:h-5 sm:w-5 text-petroleo" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
            Métodos de Pago
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">
            Formas de pago disponibles en el sistema
          </p>
        </div>
      </div>

      <Card className="max-w-xs">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Métodos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{total}</div>
        </CardContent>
      </Card>

      <GenericDataTable
        columns={columns}
        data={methods}
        isLoading={isLoading}
        searchPlaceholder="Buscar método..."
        searchColumn="name"
      />

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar método de pago?</DialogTitle>
            <DialogDescription>
              Esta acción es irreversible. Se eliminará el método{" "}
              <strong>{deleteTarget?.name}</strong> del sistema.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending}>
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
