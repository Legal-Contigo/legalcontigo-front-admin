"use client";

import * as React from "react";
import { Shield, Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { GenericDataTable } from "@/shared/components/generic-data-table";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { handleFormSubmitError, handleActionError } from "@/shared/lib/forms";
import type { UseFormReturn } from "react-hook-form";
import { getGuardColumns } from "@/features/admin/guards/components/guards-table";
import {
  CreateGuardDialog,
  type GuardFormValues,
} from "@/features/admin/guards/components/create-guard-dialog";
import { DeleteConfirmDialog } from "@/features/admin/shared/components/delete-confirm-dialog";
import {
  useGuards,
  useCreateGuard,
  useUpdateGuard,
  useDeleteGuard,
} from "@/shared/hooks/use-guards";
import type { CreateGuardRequest, ApiGuard } from "@/shared/lib/api/types";

export default function GuardsPage() {
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [createGuardOpen, setCreateGuardOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<ApiGuard | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ApiGuard | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, isLoading } = useGuards({
    page,
    per_page: 15,
    search: debouncedSearch.trim() || undefined,
  });

  const createMutation = useCreateGuard();
  const updateMutation = useUpdateGuard();
  const deleteMutation = useDeleteGuard();

  const guards = data?.data ?? [];
  const pageCount = data?.last_page ?? 1;

  React.useEffect(() => {
    setPage(1);
  }, [search]);

  const columns = React.useMemo(
    () =>
      getGuardColumns({
        onEdit: (guard) => setEditTarget(guard),
        onDelete: (guard) => setDeleteTarget(guard),
      }),
    [],
  );

  async function handleCreate(
    values: CreateGuardRequest,
    form: UseFormReturn<GuardFormValues>,
  ) {
    try {
      await createMutation.mutateAsync(values);
      toast.success("Guardia creada exitosamente");
      setCreateGuardOpen(false);
    } catch (error) {
      handleFormSubmitError(error, form, {
        defaultMessage: "Error al crear la guardia",
      });
    }
  }

  async function handleEdit(
    values: CreateGuardRequest,
    form: UseFormReturn<GuardFormValues>,
  ) {
    if (!editTarget) return;
    try {
      await updateMutation.mutateAsync({
        id: editTarget.id,
        data: values,
      });
      toast.success("Guardia actualizada exitosamente");
      setEditTarget(null);
    } catch (error) {
      handleFormSubmitError(error, form, {
        defaultMessage: "Error al actualizar la guardia",
      });
    }
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Guardia eliminada");
        setDeleteTarget(null);
      },
      onError: (error) => {
        handleActionError(error, "Error al eliminar la guardia");
      },
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-petroleo/10">
            <Shield className="h-4 w-4 sm:h-5 sm:w-5 text-petroleo" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
              Guardias
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Gestión de guardias asignadas
            </p>
          </div>
        </div>
      </div>

      <GenericDataTable
        columns={columns}
        data={guards}
        isLoading={isLoading}
        searchPlaceholder="Buscar guardia..."
        searchValue={search}
        onSearchChange={setSearch}
        pageCount={pageCount}
        currentPage={page}
        paginationLinks={data?.links}
        onPageChange={setPage}
        headerActions={
          <Button
            onClick={() => setCreateGuardOpen(true)}
            className="bg-petroleo hover:bg-petroleo/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nueva Guardia
          </Button>
        }
      />

      <CreateGuardDialog
        open={createGuardOpen}
        onOpenChange={setCreateGuardOpen}
        onSubmit={handleCreate}
        isLoading={createMutation.isPending}
      />

      <CreateGuardDialog
        open={!!editTarget}
        onOpenChange={(open) => !open && setEditTarget(null)}
        onSubmit={handleEdit}
        isLoading={updateMutation.isPending}
        guard={editTarget}
      />

      <DeleteConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="¿Eliminar guardia?"
        onConfirm={handleDelete}
        isPending={deleteMutation.isPending}
      >
        Se eliminará la guardia #{deleteTarget?.id} del abogado{" "}
        <strong>{deleteTarget?.lawyer_name ?? `#${deleteTarget?.lawyer_id}`}</strong>.
      </DeleteConfirmDialog>
    </div>
  );
}
