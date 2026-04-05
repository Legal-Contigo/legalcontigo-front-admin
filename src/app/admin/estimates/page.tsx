"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ClipboardList, Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { GenericDataTable } from "@/shared/components/generic-data-table";
import { getEstimateColumns } from "@/features/admin/estimates/components/estimates-table";
import { CreateEstimateDialog } from "@/features/admin/estimates/components/create-estimate-dialog";
import {
  useEstimatesList,
  useCreateEstimate,
  useDeleteEstimate,
  useAcceptEstimate,
} from "@/shared/hooks/use-estimates";
import { useApiLawyerOptions } from "@/shared/hooks/use-api-lawyer-options";
import { useClients } from "@/shared/hooks/use-clients";
import { useSubjectsList } from "@/shared/hooks/use-subjects";
import { useCasesList } from "@/shared/hooks/use-cases";
import type { ApiEstimate, CreateEstimateRequest } from "@/shared/lib/api/types";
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

export default function AdminEstimatesPage() {
  const router = useRouter();
  const [createOpen, setCreateOpen] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<ApiEstimate | null>(null);
  const [acceptTarget, setAcceptTarget] = React.useState<ApiEstimate | null>(null);

  const { data, isLoading } = useEstimatesList();
  const createMutation = useCreateEstimate();
  const deleteMutation = useDeleteEstimate();
  const acceptMutation = useAcceptEstimate();

  const { lawyers: lawyerOptions, isLoading: lawyersLoading } = useApiLawyerOptions();
  const { data: clientsData } = useClients();
  const { data: subjectsData } = useSubjectsList({ remove_pagination: 1 });
  const { data: casesData } = useCasesList({ per_page: 100 });

  const estimates = Array.isArray(data) ? data : data?.data ?? [];
  const total = Array.isArray(data) ? data.length : data?.total ?? 0;

  const lawyers = React.useMemo(() => {
    return lawyerOptions.map((l) => ({
      id: l.id,
      name: l.name,
    }));
  }, [lawyerOptions]);

  const clients = React.useMemo(() => {
    const raw = Array.isArray(clientsData) ? clientsData : clientsData?.data ?? [];
    return raw.map((c) => ({
      id: c.id,
      name: c.name ?? `${c.first_name ?? ""} ${c.last_name ?? ""}`.trim(),
    }));
  }, [clientsData]);

  const subjects = React.useMemo(() => {
    const raw = Array.isArray(subjectsData) ? subjectsData : subjectsData?.data ?? [];
    return raw.map((s: { id: number | string; name: string }) => ({ id: s.id, name: s.name }));
  }, [subjectsData]);

  const cases = React.useMemo(() => {
    const raw = Array.isArray(casesData) ? casesData : casesData?.data ?? [];
    return raw
      .filter((c) => c.code != null)
      .map((c) => ({ id: c.id, code: c.code as string }));
  }, [casesData]);

  const columns = React.useMemo(
    () =>
      getEstimateColumns({
        onView: (estimate) => {
          router.push(`/admin/estimates/${estimate.id}`);
        },
        onAccept: (estimate) => setAcceptTarget(estimate),
        onDelete: (estimate) => setDeleteTarget(estimate),
      }),
    [],
  );

  function handleCreate(values: CreateEstimateRequest) {
    createMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Presupuesto creado exitosamente");
        setCreateOpen(false);
      },
      onError: (error) => {
        toast.error(
          error instanceof Error ? error.message : "Error al crear el presupuesto",
        );
      },
    });
  }

  function handleAccept() {
    if (!acceptTarget) return;
    acceptMutation.mutate(acceptTarget.id, {
      onSuccess: () => {
        toast.success("Presupuesto aceptado. Se creó un nuevo caso.");
        setAcceptTarget(null);
      },
      onError: () => {
        toast.error("Error al aceptar el presupuesto");
      },
    });
  }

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
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-petroleo/10">
          <ClipboardList className="h-4 w-4 sm:h-5 sm:w-5 text-petroleo" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
            Presupuestos
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">
            Presupuestos para servicios adicionales vinculados a casos
          </p>
        </div>
      </div>

      <Card className="max-w-xs">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Presupuestos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{total}</div>
        </CardContent>
      </Card>

      <GenericDataTable
        columns={columns}
        data={estimates}
        isLoading={isLoading}
        searchPlaceholder="Buscar presupuesto..."
        searchColumn="code"
        headerActions={
          <Button
            onClick={() => setCreateOpen(true)}
            className="bg-petroleo hover:bg-petroleo/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Presupuesto
          </Button>
        }
      />

      <CreateEstimateDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreate}
        isLoading={createMutation.isPending}
        lawyers={lawyers}
        clients={clients}
        subjects={subjects}
        cases={cases}
      />

      {/* Accept confirmation */}
      <Dialog open={!!acceptTarget} onOpenChange={(open) => !open && setAcceptTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Aceptar Presupuesto</DialogTitle>
            <DialogDescription>
              Al aceptar el presupuesto <strong>{acceptTarget?.code}</strong> se creará un nuevo caso hijo y se asignará al abogado correspondiente. ¿Desea continuar?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAcceptTarget(null)}>
              Cancelar
            </Button>
            <Button
              className="bg-petroleo hover:bg-petroleo/90"
              onClick={handleAccept}
              disabled={acceptMutation.isPending}
            >
              {acceptMutation.isPending ? "Procesando..." : "Aceptar Presupuesto"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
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
