"use client";

import * as React from "react";
import { Plus, Wallet } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { GenericDataTable } from "@/shared/components/generic-data-table";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { handleFormSubmitError, handleActionError } from "@/shared/lib/forms";
import type { UseFormReturn } from "react-hook-form";
import type { AccountFormValues } from "@/features/admin/finance/accounts/lib/account-form-schema";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";

export default function AdminAccountsPage() {
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<ApiAccount | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ApiAccount | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, isLoading } = useAccountsList({
    page,
    per_page: 15,
    search: debouncedSearch.trim() || undefined,
  });
  const createMutation = useCreateAccount();
  const updateMutation = useUpdateAccount();
  const deleteMutation = useDeleteAccount();

  const accounts = Array.isArray(data) ? data : data?.data ?? [];
  const pageCount = Array.isArray(data) ? 1 : data?.last_page ?? 1;
  const paginationLinks = Array.isArray(data) ? undefined : data?.links;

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

  function handleSearchChange(val: string) {
    setSearch(val);
    setPage(1);
  }

  async function handleSubmit(
    values: AccountFormValues,
    form: UseFormReturn<AccountFormValues>,
  ) {
    const bankRequired = ["BANCARIA", "Pago Movil", "Punto De Venta (PDV)", "Biopago"].includes(values.type ?? "");
    const payload: CreateAccountRequest = {
      ...values,
      nro_account: values.nro_account?.trim() ? values.nro_account.trim() : null,
      bank_id: bankRequired ? values.bank_id ?? null : null,
    };

    if (editTarget) {
      try {
        await updateMutation.mutateAsync({ id: editTarget.id, data: payload });
        toast.success("Cuenta actualizada exitosamente");
        setCreateOpen(false);
        setEditTarget(null);
      } catch (error) {
        handleFormSubmitError(error, form, {
          defaultMessage: "Error al actualizar la cuenta",
        });
      }
    } else {
      try {
        await createMutation.mutateAsync(payload);
        toast.success("Cuenta creada exitosamente");
        setCreateOpen(false);
      } catch (error) {
        handleFormSubmitError(error, form, {
          defaultMessage: "Error al crear la cuenta",
        });
      }
    }
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Operación realizada con éxito");
        setDeleteTarget(null);
      },
      onError: (error) => {
        handleActionError(error, "Error al eliminar la cuenta");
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

      <GenericDataTable
        columns={columns}
        data={accounts}
        isLoading={isLoading}
        searchPlaceholder="Buscar cuenta..."
        searchValue={search}
        onSearchChange={handleSearchChange}
        pageCount={pageCount}
        currentPage={page}
        paginationLinks={paginationLinks}
        onPageChange={setPage}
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
                type: editTarget.type as string,
                nro_account: editTarget.nro_account ?? "",
                bank_id: editTarget.bank_id ?? null,
                currency_id: editTarget.currency_id ?? null,
                status: editTarget.status ?? "Activa",
                description: editTarget.description ?? null,
              }
            : null
        }
      />

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar o Desactivar Cuenta?</DialogTitle>
            <DialogDescription>
              Se procesará la cuenta <strong>{deleteTarget?.name}</strong>. Si posee movimientos financieros o historial contable asociado, el sistema realizará un <strong>borrado lógico (desactivación)</strong> para preservar los balances contables.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? "Procesando..." : "Confirmar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
