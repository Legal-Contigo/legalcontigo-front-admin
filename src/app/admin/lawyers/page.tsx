"use client";

import * as React from "react";
import { Plus, Users } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { GenericDataTable } from "@/shared/components/generic-data-table";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { getLawyerColumns } from "@/features/admin/lawyers/components/lawyers-table";
import { CreateLawyerDialog } from "@/features/admin/lawyers/components/create-lawyer-dialog";
import {
  useLawyers,
  useCreateLawyer,
  useDeleteLawyer,
} from "@/shared/hooks/use-lawyers";
import type { CreateLawyerRequest, ApiLawyer } from "@/shared/lib/api/types";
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

export default function AdminLawyersPage() {
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<ApiLawyer | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, isLoading } = useLawyers({
    page,
    per_page: 15,
    search: debouncedSearch.trim() || undefined,
  });
  const createMutation = useCreateLawyer();
  const deleteMutation = useDeleteLawyer();

  const lawyers = data?.data ?? [];
  const pageCount = data?.last_page ?? 1;
  const total = data?.total ?? 0;

  React.useEffect(() => {
    setPage(1);
  }, [search]);

  const columns = React.useMemo(
    () =>
      getLawyerColumns({
        onEdit: (lawyer) => {
          toast.info(
            `Edición de abogado: funcionalidad mock — El backend aún no implementa PUT /lawyers/${lawyer.id}`,
          );
        },
        onDelete: (lawyer) => setDeleteTarget(lawyer),
      }),
    [],
  );

  function handleCreate(values: CreateLawyerRequest) {
    createMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Abogado registrado exitosamente");
        setCreateOpen(false);
      },
      onError: (error) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Error al registrar el abogado",
        );
      },
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Abogado eliminado exitosamente");
        setDeleteTarget(null);
      },
      onError: () => {
        toast.error("Error al eliminar el abogado");
      },
    });
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-petroleo/10">
          <Users className="h-4 w-4 sm:h-5 sm:w-5 text-petroleo" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
            Abogados Asociados
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">
            Gestión del equipo de abogados
          </p>
        </div>
      </div>

      {/* Stats rápidos */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Abogados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Activos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {lawyers.filter((l) => l.is_active === "1").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Inactivos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-muted-foreground">
              {lawyers.filter((l) => l.is_active !== "1").length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabla */}
      <GenericDataTable
        columns={columns}
        data={lawyers}
        isLoading={isLoading}
        searchPlaceholder="Buscar abogado..."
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
            Nuevo Abogado
          </Button>
        }
      />

      {/* Diálogo: Crear */}
      <CreateLawyerDialog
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
            <DialogTitle>¿Eliminar abogado?</DialogTitle>
            <DialogDescription>
              Esta acción es irreversible. Se eliminará al abogado{" "}
              <strong>
                {deleteTarget?.name} {deleteTarget?.last_name}
              </strong>{" "}
              del sistema.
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
