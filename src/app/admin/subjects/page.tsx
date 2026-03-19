"use client";

import * as React from "react";
import { Plus, BookOpen } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { GenericDataTable } from "@/shared/components/generic-data-table";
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

export default function AdminSubjectsPage() {
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<ApiSubject | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ApiSubject | null>(null);

  const { data, isLoading } = useSubjectsList();
  const createMutation = useCreateSubject();
  const updateMutation = useUpdateSubject();
  const deleteMutation = useDeleteSubject();

  // Subjects puede venir paginado o como array directo
  const subjects = Array.isArray(data) ? data : data?.data ?? [];
  const total = Array.isArray(data) ? data.length : data?.total ?? 0;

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

  function handleSubmit(values: CreateSubjectRequest) {
    if (editTarget) {
      updateMutation.mutate(
        { id: editTarget.id, data: values },
        {
          onSuccess: () => {
            toast.success("Materia actualizada exitosamente");
            setCreateOpen(false);
            setEditTarget(null);
          },
          onError: (error) => {
            toast.error(
              error instanceof Error
                ? error.message
                : "Error al actualizar la materia",
            );
          },
        },
      );
    } else {
      createMutation.mutate(values, {
        onSuccess: () => {
          toast.success("Materia creada exitosamente");
          setCreateOpen(false);
        },
        onError: (error) => {
          toast.error(
            error instanceof Error
              ? error.message
              : "Error al crear la materia",
          );
        },
      });
    }
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Materia eliminada exitosamente");
        setDeleteTarget(null);
      },
      onError: () => {
        toast.error("Error al eliminar la materia");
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

      {/* Stats */}
      <Card className="max-w-xs">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Materias</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{total}</div>
        </CardContent>
      </Card>

      {/* Tabla */}
      <GenericDataTable
        columns={columns}
        data={subjects}
        isLoading={isLoading}
        searchPlaceholder="Buscar materia..."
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
