"use client";

import * as React from "react";
import { Plus, BookOpen } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { GenericDataTable } from "@/shared/components/generic-data-table";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { handleFormSubmitError, handleActionError } from "@/shared/lib/forms";
import type { UseFormReturn } from "react-hook-form";
import { getSubjectColumns } from "@/features/admin/subjects/components/subjects-table";
import { CreateSubjectDialog } from "@/features/admin/subjects/components/create-subject-dialog";
import {
  useSubjectsList,
  useCreateSubject,
  useUpdateSubject,
  useDeleteSubject,
} from "@/shared/hooks/use-subjects";
import type { ApiSubject, CreateSubjectRequest } from "@/shared/lib/api/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";

export default function AdminSubjectsPage() {
  const [search, setSearch] = React.useState("");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<ApiSubject | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ApiSubject | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, isLoading } = useSubjectsList({
    search: debouncedSearch.trim() || undefined,
  });
  const createMutation = useCreateSubject();
  const updateMutation = useUpdateSubject();
  const deleteMutation = useDeleteSubject();

  // Subjects puede venir paginado o como array directo
  const subjects = Array.isArray(data) ? data : data?.data ?? [];

  const columns = React.useMemo(
    () =>
      getSubjectColumns({
        onEdit: (subject) => {
          setEditTarget(subject);
          setCreateOpen(true);
        },
        onDelete: (subject) => setDeleteTarget(subject),
      }),
    [],
  );

  async function handleSubmit(
    values: CreateSubjectRequest,
    form: UseFormReturn<CreateSubjectRequest>,
  ) {
    if (editTarget) {
      try {
        await updateMutation.mutateAsync({ id: editTarget.id, data: values });
        toast.success("Materia actualizada exitosamente");
        setCreateOpen(false);
        setEditTarget(null);
      } catch (error) {
        handleFormSubmitError(error, form, {
          defaultMessage: "Error al actualizar la materia",
        });
      }
    } else {
      try {
        await createMutation.mutateAsync(values);
        toast.success("Materia creada exitosamente");
        setCreateOpen(false);
      } catch (error) {
        handleFormSubmitError(error, form, {
          defaultMessage: "Error al crear la materia",
        });
      }
    }
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Materia eliminada exitosamente");
        setDeleteTarget(null);
      },
      onError: (error) => {
        handleActionError(error, "Error al eliminar la materia");
      },
    });
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-petroleo/10">
          <BookOpen className="h-4 w-4 sm:h-5 sm:w-5 text-petroleo" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
            Materias Legales
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">
            Áreas del derecho disponibles
          </p>
        </div>
      </div>

      {/* Tabla */}
      <GenericDataTable
        columns={columns}
        data={subjects}
        isLoading={isLoading}
        searchPlaceholder="Buscar materia..."
        searchValue={search}
        onSearchChange={setSearch}
        headerActions={
          <Button
            onClick={() => {
              setEditTarget(null);
              setCreateOpen(true);
            }}
            className="bg-petroleo hover:bg-petroleo/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nueva Materia
          </Button>
        }
      />

      {/* Diálogo: Crear / Editar */}
      <CreateSubjectDialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open);
          if (!open) setEditTarget(null);
        }}
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
        editData={editTarget ? { id: editTarget.id, name: editTarget.name } : null}
      />

      {/* Diálogo: Confirmar eliminación */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar materia?</DialogTitle>
            <DialogDescription>
              Esta acción es irreversible. Se eliminará la materia{" "}
              <strong>{deleteTarget?.name}</strong> del sistema.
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
