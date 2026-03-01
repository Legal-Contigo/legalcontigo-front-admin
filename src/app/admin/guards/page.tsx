"use client";

import * as React from "react";
import { Plus, Shield } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { GenericDataTable } from "@/shared/components/generic-data-table";
import { getGuardColumns } from "@/features/admin/components/guards-table";
import { CreateGuardDialog } from "@/features/admin/components/create-guard-dialog";
import {
  useGuards,
  useCreateGuard,
  useDeleteGuard,
} from "@/shared/hooks/use-guards";
import type { CreateGuardRequest, ApiGuard } from "@/shared/lib/api/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";

export default function GuardsPage() {
  const [page, setPage] = React.useState(1);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<ApiGuard | null>(null);

  const { data, isLoading } = useGuards({ page, per_page: 15 });
  const createMutation = useCreateGuard();
  const deleteMutation = useDeleteGuard();

  const guards = data?.data ?? [];
  const pageCount = data?.last_page ?? 1;

  const columns = React.useMemo(
    () =>
      getGuardColumns({
        onEdit: (guard) => {
          toast.info(
            `Edición de guardia: funcionalidad mock — El backend aún no implementa PUT /guards/${guard.id}`,
          );
        },
        onDelete: (guard) => setDeleteTarget(guard),
      }),
    [],
  );

  function handleCreate(values: CreateGuardRequest) {
    createMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Guardia creada exitosamente");
        setCreateOpen(false);
      },
      onError: (error) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Error al crear la guardia",
        );
      },
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Guardia eliminada (mock)");
        setDeleteTarget(null);
      },
      onError: () => {
        toast.error("Error al eliminar la guardia");
      },
    });
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-petroleo/10">
          <Shield className="h-4 w-4 sm:h-5 sm:w-5 text-petroleo" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
            Guardias
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">
            Gestión de turnos de guardia
          </p>
        </div>
      </div>

      {/* Tabla */}
      <GenericDataTable
        columns={columns}
        data={guards}
        isLoading={isLoading}
        searchPlaceholder="Buscar guardia..."
        pageCount={pageCount}
        currentPage={page}
        onPageChange={setPage}
        headerActions={
          <Button
            onClick={() => setCreateOpen(true)}
            className="bg-petroleo hover:bg-petroleo/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nueva Guardia
          </Button>
        }
      />

      {/* Diálogo: Crear */}
      <CreateGuardDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreate}
        isLoading={createMutation.isPending}
      />

      {/* Diálogo: Confirmar eliminación (mock) */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar guardia?</DialogTitle>
            <DialogDescription>
              Se eliminará la guardia #{deleteTarget?.id} del abogado{" "}
              <strong>
                {deleteTarget?.lawyer_name ?? `#${deleteTarget?.lawyer_id}`}
              </strong>
              .
              <br />
              <span className="text-amber-600 text-xs mt-2 block">
                ⚠ Esta funcionalidad usa datos mock — el backend aún no
                implementa DELETE /guards/:id
              </span>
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
