"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ClipboardList, Plus } from "lucide-react";
import { toast } from "sonner";

import { GenericDataTable } from "@/shared/components/generic-data-table";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { getEstimateColumns } from "@/features/admin/estimates/components/estimates-table";
import { useDeleteEstimate, useEstimatesList } from "@/shared/hooks/use-estimates";
import type { ApiEstimate } from "@/shared/lib/api/types";

export function AdminEstimatesPage() {
  const router = useRouter();
  const [search, setSearch] = React.useState("");
  const [deleteTarget, setDeleteTarget] = React.useState<ApiEstimate | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, isLoading } = useEstimatesList({
    search: debouncedSearch.trim() || undefined,
  });
  const deleteMutation = useDeleteEstimate();

  const estimates = Array.isArray(data) ? data : data?.data ?? [];

  const columns = React.useMemo(
    () =>
      getEstimateColumns({
        onView: (estimate) => {
          router.push(`/admin/finance/estimates/${estimate.id}`);
        },
        onDelete: (estimate) => setDeleteTarget(estimate),
      }),
    [router],
  );

  function handleDelete() {
    if (!deleteTarget) return;

    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Presupuesto eliminado exitosamente");
        setDeleteTarget(null);
      },
      onError: () => {
        toast.error("Error al eliminar el presupuesto");
      },
    });
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-petroleo/10 sm:h-10 sm:w-10">
          <ClipboardList className="h-4 w-4 text-petroleo sm:h-5 sm:w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold tracking-tight text-petroleo sm:text-2xl">
            Presupuestos
          </h1>
          <p className="truncate text-xs text-muted-foreground sm:text-sm">
            Presupuestos vinculados a casos dentro del módulo financiero
          </p>
        </div>
      </div>

      <GenericDataTable
        columns={columns}
        data={estimates}
        isLoading={isLoading}
        searchPlaceholder="Buscar presupuesto..."
        searchValue={search}
        onSearchChange={setSearch}
        headerActions={
          <Button
            onClick={() => router.push("/admin/finance/estimates/new")}
            className="bg-petroleo hover:bg-petroleo/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Presupuesto
          </Button>
        }
      />

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar Presupuesto</DialogTitle>
            <DialogDescription>
              ¿Está seguro de eliminar el presupuesto <strong>{deleteTarget?.code}</strong>? Esta acción no se puede deshacer.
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
              {deleteMutation.isPending ? "Eliminando..." : "Eliminar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}