"use client";

import * as React from "react";
import { CalendarDays, Shield, Clock, Plus } from "lucide-react";
import { toast } from "sonner";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Button } from "@/shared/components/ui/button";
import { SchedulingCalendar } from "@/features/admin/components/scheduling-calendar";
import { GenericDataTable } from "@/shared/components/generic-data-table";
import { getGuardColumns } from "@/features/admin/components/guards-table";
import { getAvailabilityColumns } from "@/features/admin/components/availabilities-table";
import { CreateGuardDialog } from "@/features/admin/components/create-guard-dialog";
import { CreateAvailabilityDialog } from "@/features/admin/components/create-availability-dialog";
import {
  useGuards,
  useCreateGuard,
  useDeleteGuard,
} from "@/shared/hooks/use-guards";
import {
  useAvailabilities,
  useCreateAvailability,
  useDeleteAvailability,
} from "@/shared/hooks/use-availabilities";
import type {
  CreateGuardRequest,
  CreateAvailabilityRequest,
  ApiGuard,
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

type TabValue = "calendar" | "guards" | "availabilities";

export default function SchedulingPage() {
  const [activeTab, setActiveTab] = React.useState<TabValue>("calendar");

  // ── Guards state ──
  const [guardsPage, setGuardsPage] = React.useState(1);
  const [createGuardOpen, setCreateGuardOpen] = React.useState(false);
  const [deleteGuardTarget, setDeleteGuardTarget] = React.useState<ApiGuard | null>(null);

  // ── Availabilities state ──
  const [availPage, setAvailPage] = React.useState(1);
  const [createAvailOpen, setCreateAvailOpen] = React.useState(false);
  const [deleteAvailTarget, setDeleteAvailTarget] = React.useState<ApiAvailability | null>(null);

  // ── Queries ──
  const { data: guardsData, isLoading: guardsLoading } = useGuards({
    page: guardsPage,
    per_page: activeTab === "calendar" ? 100 : 15,
    all: activeTab === "calendar" ? 1 : undefined,
  });
  const { data: availData, isLoading: availLoading } = useAvailabilities({
    page: availPage,
    per_page: 15,
  });

  // ── Mutations ──
  const createGuardMutation = useCreateGuard();
  const deleteGuardMutation = useDeleteGuard();
  const createAvailMutation = useCreateAvailability();
  const deleteAvailMutation = useDeleteAvailability();

  // ── Data ──
  const guards = guardsData?.data ?? [];
  const guardsPageCount = guardsData?.last_page ?? 1;
  const availabilities = availData?.data ?? [];
  const availPageCount = availData?.last_page ?? 1;

  // ── Guard columns ──
  const guardColumns = React.useMemo(
    () =>
      getGuardColumns({
        onEdit: (guard) => {
          toast.info(
            `Edición de guardia: funcionalidad mock — El backend aún no implementa PUT /guards/${guard.id}`,
          );
        },
        onDelete: (guard) => setDeleteGuardTarget(guard),
      }),
    [],
  );

  // ── Availability columns ──
  const availColumns = React.useMemo(
    () =>
      getAvailabilityColumns({
        onEdit: (avail) => {
          toast.info(
            `Edición de disponibilidad: funcionalidad mock — El backend aún no implementa PUT /availabilities/${avail.id}`,
          );
        },
        onDelete: (avail) => setDeleteAvailTarget(avail),
      }),
    [],
  );

  // ── Handlers ──
  function handleCreateGuard(values: CreateGuardRequest) {
    createGuardMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Guardia creada exitosamente");
        setCreateGuardOpen(false);
      },
      onError: (error) => {
        toast.error(
          error instanceof Error ? error.message : "Error al crear la guardia",
        );
      },
    });
  }

  function handleDeleteGuard() {
    if (!deleteGuardTarget) return;
    deleteGuardMutation.mutate(deleteGuardTarget.id, {
      onSuccess: () => {
        toast.success("Guardia eliminada");
        setDeleteGuardTarget(null);
      },
      onError: () => toast.error("Error al eliminar la guardia"),
    });
  }

  function handleCreateAvail(values: CreateAvailabilityRequest) {
    createAvailMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Disponibilidad creada exitosamente");
        setCreateAvailOpen(false);
      },
      onError: (error) => {
        toast.error(
          error instanceof Error ? error.message : "Error al crear la disponibilidad",
        );
      },
    });
  }

  function handleDeleteAvail() {
    if (!deleteAvailTarget) return;
    deleteAvailMutation.mutate(deleteAvailTarget.id, {
      onSuccess: () => {
        toast.success("Disponibilidad eliminada");
        setDeleteAvailTarget(null);
      },
      onError: () => toast.error("Error al eliminar la disponibilidad"),
    });
  }

  // Quick-create button based on active tab
  const createButton = (
    <div className="flex flex-wrap items-center gap-2">
      {activeTab !== "availabilities" && (
        <Button
          onClick={() => setCreateGuardOpen(true)}
          className="bg-petroleo hover:bg-petroleo/90"
          size="sm"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Nueva Guardia
        </Button>
      )}
      {activeTab !== "guards" && (
        <Button
          onClick={() => setCreateAvailOpen(true)}
          variant="outline"
          size="sm"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Nueva Disponibilidad
        </Button>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-petroleo/10">
            <CalendarDays className="h-4 w-4 sm:h-5 sm:w-5 text-petroleo" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
              Programación
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Gestión de guardias y disponibilidades
            </p>
          </div>
        </div>
        {createButton}
      </div>

      {/* ── Tabs ── */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as TabValue)}
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="calendar" className="gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" />
            Calendario
          </TabsTrigger>
          <TabsTrigger value="guards" className="gap-1.5">
            <Shield className="h-3.5 w-3.5" />
            Guardias
          </TabsTrigger>
          <TabsTrigger value="availabilities" className="gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            Disponibilidades
          </TabsTrigger>
        </TabsList>

        {/* ── Calendar View ── */}
        <TabsContent value="calendar" className="mt-0">
          <div className="rounded-xl border border-border/60 bg-card p-2 sm:p-4" style={{ height: "calc(100vh - 320px)", minHeight: "400px" }}>
            <SchedulingCalendar
              guards={guards}
              availabilities={availabilities}
              isLoading={guardsLoading || availLoading}
            />
          </div>
        </TabsContent>

        {/* ── Guards Table ── */}
        <TabsContent value="guards" className="mt-0">
          <GenericDataTable
            columns={guardColumns}
            data={guards}
            isLoading={guardsLoading}
            searchPlaceholder="Buscar guardia..."
            pageCount={guardsPageCount}
            currentPage={guardsPage}
            onPageChange={setGuardsPage}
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
        </TabsContent>

        {/* ── Availabilities Table ── */}
        <TabsContent value="availabilities" className="mt-0">
          <GenericDataTable
            columns={availColumns}
            data={availabilities}
            isLoading={availLoading}
            searchPlaceholder="Buscar disponibilidad..."
            searchColumn="name"
            pageCount={availPageCount}
            currentPage={availPage}
            onPageChange={setAvailPage}
            headerActions={
              <Button
                onClick={() => setCreateAvailOpen(true)}
                className="bg-petroleo hover:bg-petroleo/90"
              >
                <Plus className="mr-2 h-4 w-4" />
                Nueva Disponibilidad
              </Button>
            }
          />
        </TabsContent>
      </Tabs>

      {/* ── Dialogs ── */}

      {/* Create Guard */}
      <CreateGuardDialog
        open={createGuardOpen}
        onOpenChange={setCreateGuardOpen}
        onSubmit={handleCreateGuard}
        isLoading={createGuardMutation.isPending}
      />

      {/* Create Availability */}
      <CreateAvailabilityDialog
        open={createAvailOpen}
        onOpenChange={setCreateAvailOpen}
        onSubmit={handleCreateAvail}
        isLoading={createAvailMutation.isPending}
      />

      {/* Delete Guard Confirm */}
      <Dialog
        open={!!deleteGuardTarget}
        onOpenChange={(open) => !open && setDeleteGuardTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar guardia?</DialogTitle>
            <DialogDescription>
              Se eliminará la guardia #{deleteGuardTarget?.id} del abogado{" "}
              <strong>
                {deleteGuardTarget?.lawyer_name ?? `#${deleteGuardTarget?.lawyer_id}`}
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
            <Button variant="outline" onClick={() => setDeleteGuardTarget(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteGuard}
              disabled={deleteGuardMutation.isPending}
            >
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Availability Confirm */}
      <Dialog
        open={!!deleteAvailTarget}
        onOpenChange={(open) => !open && setDeleteAvailTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar disponibilidad?</DialogTitle>
            <DialogDescription>
              Se eliminará la disponibilidad{" "}
              <strong>{deleteAvailTarget?.name}</strong> ({deleteAvailTarget?.since} - {deleteAvailTarget?.until}).
              <br />
              <span className="text-amber-600 text-xs mt-2 block">
                ⚠ Esta funcionalidad usa datos mock — el backend aún no
                implementa DELETE /availabilities/:id
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteAvailTarget(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAvail}
              disabled={deleteAvailMutation.isPending}
            >
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
