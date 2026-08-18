"use client";

import * as React from "react";
import { Clock, Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { GenericDataTable } from "@/shared/components/generic-data-table";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { handleFormSubmitError, handleActionError } from "@/shared/lib/forms";
import type { UseFormReturn } from "react-hook-form";
import { getAvailabilityColumns } from "@/features/admin/availabilities/components/availabilities-table";
import {
  CreateAvailabilityDialog,
  type AvailabilityFormValues,
} from "@/features/admin/availabilities/components/create-availability-dialog";
import { DeleteConfirmDialog } from "@/features/admin/shared/components/delete-confirm-dialog";
import {
  useAvailabilities,
  useCreateAvailability,
  useDeleteAvailability,
} from "@/shared/hooks/use-availabilities";
import type { CreateAvailabilityRequest, ApiAvailability } from "@/shared/lib/api/types";

export default function AvailabilitiesPage() {
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<ApiAvailability | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, isLoading } = useAvailabilities({
    page,
    per_page: 15,
    search: debouncedSearch.trim() || undefined,
  });

  const createMutation = useCreateAvailability();
  const deleteMutation = useDeleteAvailability();

  const availabilities = data?.data ?? [];
  const pageCount = data?.last_page ?? 1;

  React.useEffect(() => {
    setPage(1);
  }, [search]);

  const columns = React.useMemo(
    () =>
      getAvailabilityColumns({
        onDelete: (avail) => setDeleteTarget(avail),
      }),
    [],
  );

  async function handleCreate(
    values: CreateAvailabilityRequest,
    form: UseFormReturn<AvailabilityFormValues>,
  ) {
    try {
      await createMutation.mutateAsync(values);
      toast.success("Disponibilidad creada exitosamente");
      setCreateOpen(false);
    } catch (error) {
      handleFormSubmitError(error, form, {
        defaultMessage: "Error al crear la disponibilidad",
      });
    }
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Disponibilidad eliminada");
        setDeleteTarget(null);
      },
      onError: (error) => {
        handleActionError(error, "Error al eliminar la disponibilidad");
      },
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-petroleo/10">
            <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-petroleo" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
              Disponibilidades
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Gestión de bloqueos de agenda
            </p>
          </div>
        </div>
      </div>

      <GenericDataTable
        columns={columns}
        data={availabilities}
        isLoading={isLoading}
        searchPlaceholder="Buscar disponibilidad..."
        searchValue={search}
        onSearchChange={setSearch}
        pageCount={pageCount}
        currentPage={page}
        paginationLinks={data?.links}
        onPageChange={setPage}
        headerActions={
          <Button
            onClick={() => setCreateOpen(true)}
            className="bg-petroleo hover:bg-petroleo/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nueva Disponibilidad
          </Button>
        }
      />

      <CreateAvailabilityDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreate}
        isLoading={createMutation.isPending}
      />

      <DeleteConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="¿Eliminar disponibilidad?"
        onConfirm={handleDelete}
        isPending={deleteMutation.isPending}
        warning="Esta funcionalidad usa datos mock — el backend aún no implementa DELETE /availabilities/:id"
      >
        Se eliminará la disponibilidad{" "}
        <strong>{deleteTarget?.name}</strong> ({deleteTarget?.since} - {deleteTarget?.until}).
      </DeleteConfirmDialog>
    </div>
  );
}
