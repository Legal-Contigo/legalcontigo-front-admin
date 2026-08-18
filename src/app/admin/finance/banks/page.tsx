"use client";

import * as React from "react";
import { Plus, Landmark } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { GenericDataTable } from "@/shared/components/generic-data-table";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { handleFormSubmitError, handleActionError } from "@/shared/lib/forms";
import type { UseFormReturn } from "react-hook-form";
import { getBankColumns } from "@/features/admin/finance/banks/components/banks-table";
import {
  CreateBankDialog,
  type BankFormValues,
} from "@/features/admin/finance/banks/components/create-bank-dialog";
import {
  useBanksList,
  useCreateBank,
  useUpdateBank,
  useDeleteBank,
} from "@/shared/hooks/use-banks";
import type { ApiBank, CreateBankRequest } from "@/shared/lib/api/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";

export default function AdminBanksPage() {
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<ApiBank | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ApiBank | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, isLoading } = useBanksList({
    page,
    per_page: 15,
    search: debouncedSearch.trim() || undefined,
  });
  const createMutation = useCreateBank();
  const updateMutation = useUpdateBank();
  const deleteMutation = useDeleteBank();

  const banks = Array.isArray(data) ? data : data?.data ?? [];
  const pageCount = Array.isArray(data) ? 1 : data?.last_page ?? 1;
  const paginationLinks = Array.isArray(data) ? undefined : data?.links;

  React.useEffect(() => {
    setPage(1);
  }, [search]);

  const columns = React.useMemo(
    () =>
      getBankColumns({
        onEdit: (bank) => {
          setEditTarget(bank);
          setCreateOpen(true);
        },
        onDelete: (bank) => setDeleteTarget(bank),
      }),
    [],
  );

  async function handleSubmit(
    values: CreateBankRequest,
    form: UseFormReturn<BankFormValues>,
  ) {
    if (editTarget) {
      try {
        await updateMutation.mutateAsync({ id: editTarget.id, data: values });
        toast.success("Banco actualizado exitosamente");
        setCreateOpen(false);
        setEditTarget(null);
      } catch (error) {
        handleFormSubmitError(error, form, {
          defaultMessage: "Error al actualizar el banco",
        });
      }
    } else {
      try {
        await createMutation.mutateAsync(values);
        toast.success("Banco creado exitosamente");
        setCreateOpen(false);
      } catch (error) {
        handleFormSubmitError(error, form, {
          defaultMessage: "Error al crear el banco",
        });
      }
    }
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Banco eliminado exitosamente");
        setDeleteTarget(null);
      },
      onError: (error) => {
        handleActionError(error, "Error al eliminar el banco");
      },
    });
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-petroleo/10">
          <Landmark className="h-4 w-4 sm:h-5 sm:w-5 text-petroleo" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
            Bancos
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">
            Instituciones bancarias registradas
          </p>
        </div>
      </div>

      <GenericDataTable
        columns={columns}
        data={banks}
        isLoading={isLoading}
        searchPlaceholder="Buscar banco..."
        searchValue={search}
        onSearchChange={setSearch}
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
            Nuevo Banco
          </Button>
        }
      />

      <CreateBankDialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open);
          if (!open) setEditTarget(null);
        }}
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
        editData={editTarget ? { id: editTarget.id, name: editTarget.name, code: editTarget.code } : null}
      />

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar banco?</DialogTitle>
            <DialogDescription>
              Esta acción es irreversible. Se eliminará el banco{" "}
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
