"use client";

import * as React from "react";
import { Plus, CreditCard } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { GenericDataTable } from "@/shared/components/generic-data-table";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { handleFormSubmitError, handleActionError } from "@/shared/lib/forms";
import type { UseFormReturn } from "react-hook-form";
import {
  getPlanColumns,
  CreatePlanDialog,
  EditPlanDialog,
  type PlanFormValues,
  type EditPlanFormValues,
} from "@/features/admin/plans/components";
import {
  usePlans,
  useCreatePlan,
  useUpdatePlan,
  useDeletePlan,
} from "@/shared/hooks/use-plans";
import type { CreatePlanRequest, ApiPlan } from "@/shared/lib/api/types";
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

export default function AdminPlansPage() {
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<ApiPlan | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ApiPlan | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, isLoading } = usePlans({
    page,
    per_page: 15,
    search: debouncedSearch.trim() || undefined,
  });
  const createMutation = useCreatePlan();
  const updateMutation = useUpdatePlan();
  const deleteMutation = useDeletePlan();

  const plans = data?.data ?? [];
  const pageCount = data?.last_page ?? 1;
  const total = data?.total ?? 0;

  const columns = React.useMemo(
    () =>
      getPlanColumns({
        onEdit: (plan) => setEditTarget(plan),
        onDelete: (plan) => setDeleteTarget(plan),
      }),
    [],
  );

  async function handleCreate(
    values: CreatePlanRequest,
    form: UseFormReturn<PlanFormValues>,
  ) {
    try {
      await createMutation.mutateAsync(values);
      toast.success("Plan creado exitosamente");
      setCreateOpen(false);
    } catch (error) {
      handleFormSubmitError(error, form, {
        defaultMessage: "Error al crear el plan",
      });
    }
  }

  async function handleUpdate(
    values: { name: string; price: number; duration: number; minutes_limit: number },
    form: UseFormReturn<EditPlanFormValues>,
  ) {
    if (!editTarget) return;
    try {
      await updateMutation.mutateAsync({ id: editTarget.id, data: values });
      toast.success("Plan actualizado exitosamente");
      setEditTarget(null);
    } catch (error) {
      handleFormSubmitError(error, form, {
        defaultMessage: "Error al actualizar el plan",
      });
    }
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Plan eliminado exitosamente");
        setDeleteTarget(null);
      },
      onError: (error) => {
        handleActionError(error, "Error al eliminar el plan");
      },
    });
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-petroleo/10">
          <CreditCard className="h-4 w-4 sm:h-5 sm:w-5 text-petroleo" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
            Planes de Suscripción
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">
            Gestión de planes para clientes
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-3 grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Planes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rango de Precios</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black tracking-tight text-emerald-600 dark:text-emerald-400">
              {plans.length > 0
                ? `$${Math.min(...plans.map((p) => parseFloat(p.price) || 0))} — $${Math.max(...plans.map((p) => parseFloat(p.price) || 0))}`
                : "—"}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabla */}
      <GenericDataTable
        columns={columns}
        data={plans}
        isLoading={isLoading}
        searchPlaceholder="Buscar plan..."
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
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
            Nuevo Plan
          </Button>
        }
      />

      {/* Diálogo: Crear */}
      <CreatePlanDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreate}
        isLoading={createMutation.isPending}
      />

      {/* Diálogo: Editar */}
      <EditPlanDialog
        open={!!editTarget}
        onOpenChange={(open) => !open && setEditTarget(null)}
        plan={editTarget}
        onSubmit={handleUpdate}
        isLoading={updateMutation.isPending}
      />

      {/* Diálogo: Confirmar eliminación */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar plan?</DialogTitle>
            <DialogDescription>
              Esta acción es irreversible. Se eliminará el plan{" "}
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
