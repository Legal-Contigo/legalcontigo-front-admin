"use client";

import * as React from "react";
import { Plus, Wallet } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { GenericDataTable } from "@/shared/components/generic-data-table";
import { getAccountColumns } from "@/features/admin/finance/accounts/components/accounts-table";
import { CreateAccountDialog } from "@/features/admin/finance/accounts/components/create-account-dialog";
import {
  useAccountsList,
  useCreateAccount,
  useUpdateAccount,
  useDeleteAccount,
} from "@/shared/hooks/use-accounts";
import type { ApiAccount, CreateAccountRequest } from "@/shared/lib/api/types";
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

export default function AdminAccountsPage() {
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<ApiAccount | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ApiAccount | null>(null);

  const { data, isLoading } = useAccountsList();
  const createMutation = useCreateAccount();
  const updateMutation = useUpdateAccount();
  const deleteMutation = useDeleteAccount();

  const accounts = Array.isArray(data) ? data : data?.data ?? [];
  const total = Array.isArray(data) ? data.length : data?.total ?? 0;

  const columns = React.useMemo(
    () =>
      getAccountColumns({
        onEdit: (account) => {
          setEditTarget(account);
          setCreateOpen(true);
        },
        onDelete: (account) => setDeleteTarget(account),
      }),
    [],
  );

  function handleSubmit(values: CreateAccountRequest) {
    if (editTarget) {
      updateMutation.mutate(
        { id: editTarget.id, data: values },
        {
          onSuccess: () => {
            toast.success("Cuenta actualizada exitosamente");
            setCreateOpen(false);
            setEditTarget(null);
          },
          onError: (error) => {
            toast.error(
              error instanceof Error ? error.message : "Error al actualizar la cuenta",
            );
          },
        },
      );
    } else {
      createMutation.mutate(values, {
        onSuccess: () => {
          toast.success("Cuenta creada exitosamente");
          setCreateOpen(false);
        },
        onError: (error) => {
          toast.error(
            error instanceof Error ? error.message : "Error al crear la cuenta",
          );
        },
      });
    }
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Cuenta eliminada exitosamente");
        setDeleteTarget(null);
      },
      onError: () => {
        toast.error("Error al eliminar la cuenta");
      },
    });
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-petroleo/10">
          <Wallet className="h-4 w-4 sm:h-5 sm:w-5 text-petroleo" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
            Cuentas
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">
            Cuentas bancarias y cajas registradas
          </p>
        </div>
      </div>

      <Card className="max-w-xs">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Cuentas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{total}</div>
        </CardContent>
      </Card>

      <GenericDataTable
        columns={columns}
        data={accounts}
        isLoading={isLoading}
        searchPlaceholder="Buscar cuenta..."
        searchColumn="name"
        headerActions={
          <Button
            onClick={() => {
              setEditTarget(null);
              setCreateOpen(true);
            }}
            className="bg-petroleo hover:bg-petroleo/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nueva Cuenta
          </Button>
        }
      />

      <CreateAccountDialog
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
                name: editTarget.name,
                type: editTarget.type as "caja" | "banco",
                nro_account: editTarget.nro_account ?? "",
                bank_id: editTarget.bank_id ?? null,
                description: editTarget.description ?? null,
              }
            : null
        }
      />

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar cuenta?</DialogTitle>
            <DialogDescription>
              Esta acción es irreversible. Se eliminará la cuenta{" "}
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
