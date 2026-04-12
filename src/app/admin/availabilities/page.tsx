"use client";

import * as React from "react";
import { Plus, Clock } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { GenericDataTable } from "@/shared/components/generic-data-table";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { getAvailabilityColumns } from "@/features/admin/availabilities/components/availabilities-table";
import { CreateAvailabilityDialog } from "@/features/admin/availabilities/components/create-availability-dialog";
import {
  useAvailabilities,
  useCreateAvailability,
  useDeleteAvailability,
} from "@/shared/hooks/use-availabilities";
import type {
  CreateAvailabilityRequest,
  ApiAvailability,
} from "@/shared/lib/api/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";

export default function AvailabilitiesPage() {
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [deleteTarget, setDeleteTarget] =
    React.useState<ApiAvailability | null>(null);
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
        onEdit: (avail) => {
          toast.info(
            `Edición de disponibilidad "${avail.name}": el backend no soporta actualización. Elimine y cree una nueva.`,
          );
        },
        onDelete: (avail) => setDeleteTarget(avail),
      }),
    [],
  );

  function handleCreate(values: CreateAvailabilityRequest) {
    createMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Disponibilidad creada exitosamente");
        setCreateOpen(false);
      },
      onError: (error) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Error al crear la disponibilidad",
        );
      },
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Disponibilidad eliminada exitosamente");
        setDeleteTarget(null);
      },
      onError: () => {
        toast.error("Error al eliminar la disponibilidad");
      },
    });
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-petroleo/10">
          <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-petroleo" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
            Disponibilidades
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">
            Horarios de los abogados
          </p>
        </div>
      </div>

      {/* Tabla */}
      <GenericDataTable
        columns={columns}
        data={availabilities}
        isLoading={isLoading}
        searchPlaceholder="Buscar disponibilidad..."
        searchValue={search}
        onSearchChange={setSearch}
        pageCount={pageCount}
        currentPage={page}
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

      {/* Diálogo: Crear */}
      <CreateAvailabilityDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreate}
        isLoading={createMutation.isPending}
      />

      {/* Diálogo: Confirmar eliminación */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar disponibilidad?</DialogTitle>
            <DialogDescription>
              Se eliminará la disponibilidad{" "}
              <strong>{deleteTarget?.name}</strong> ({deleteTarget?.since} -{" "}
              {deleteTarget?.until}). Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
            >
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
