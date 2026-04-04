"use client";

import * as React from "react";
import { Plus, Receipt } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { GenericDataTable } from "@/shared/components/generic-data-table";
import { getPaymentColumns } from "@/features/admin/finance/payments/components/payments-table";
import { CreatePaymentDialog } from "@/features/admin/finance/payments/components/create-payment-dialog";
import {
  usePaymentsList,
  useCreatePayment,
  useUpdatePayment,
  useDeletePayment,
} from "@/shared/hooks/use-payment-records";
import type { ApiPayment, CreatePaymentRequest } from "@/shared/lib/api/types";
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

export default function AdminPaymentsPage() {
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<ApiPayment | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ApiPayment | null>(null);

  const { data, isLoading } = usePaymentsList();
  const createMutation = useCreatePayment();
  const updateMutation = useUpdatePayment();
  const deleteMutation = useDeletePayment();

  const payments = Array.isArray(data) ? data : data?.data ?? [];
  const total = Array.isArray(data) ? data.length : data?.total ?? 0;

  const columns = React.useMemo(
    () =>
      getPaymentColumns({
        onEdit: (payment) => {
          setEditTarget(payment);
          setCreateOpen(true);
        },
        onDelete: (payment) => setDeleteTarget(payment),
      }),
    [],
  );

  function handleSubmit(values: CreatePaymentRequest) {
    if (editTarget) {
      updateMutation.mutate(
        { id: editTarget.id, data: values },
        {
          onSuccess: () => {
            toast.success("Pago actualizado exitosamente");
            setCreateOpen(false);
            setEditTarget(null);
          },
          onError: (error) => {
            toast.error(
              error instanceof Error ? error.message : "Error al actualizar el pago",
            );
          },
        },
      );
    } else {
      createMutation.mutate(values, {
        onSuccess: () => {
          toast.success("Pago registrado exitosamente");
          setCreateOpen(false);
        },
        onError: (error) => {
          toast.error(
            error instanceof Error ? error.message : "Error al registrar el pago",
          );
        },
      });
    }
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Pago eliminado exitosamente");
        setDeleteTarget(null);
      },
      onError: () => {
        toast.error("Error al eliminar el pago");
      },
    });
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-petroleo/10">
          <Receipt className="h-4 w-4 sm:h-5 sm:w-5 text-petroleo" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
            Pagos
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">
            Registro de pagos del sistema
          </p>
        </div>
      </div>

      <Card className="max-w-xs">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Pagos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{total}</div>
        </CardContent>
      </Card>

      <GenericDataTable
        columns={columns}
        data={payments}
        isLoading={isLoading}
        searchPlaceholder="Buscar pago..."
        searchColumn="code"
        headerActions={
          <Button
            onClick={() => {
              setEditTarget(null);
              setCreateOpen(true);
            }}
            className="bg-petroleo hover:bg-petroleo/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Pago
          </Button>
        }
      />

      <CreatePaymentDialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open);
          if (!open) setEditTarget(null);
        }}
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
        editData={
          editTarget
            ? {
                id: editTarget.id,
                amount: parseFloat(String(editTarget.amount)),
                reference: editTarget.reference ?? null,
                account_id: editTarget.account_id ?? null,
                payment_method_id: editTarget.payment_method_id ?? null,
                dollar: parseFloat(String(editTarget.dollar ?? 0)),
                dollar_date: editTarget.dollar_date ?? "",
                description: editTarget.description ?? null,
              }
            : null
        }
      />

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar pago?</DialogTitle>
            <DialogDescription>
              Esta acción es irreversible. Se eliminará el pago{" "}
              <strong>{deleteTarget?.code}</strong> del sistema.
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
