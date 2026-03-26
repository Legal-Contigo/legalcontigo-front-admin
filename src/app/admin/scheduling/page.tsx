"use client";

import * as React from "react";
import { CalendarDays, Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { SchedulingCalendar } from "@/features/admin/scheduling/components/scheduling-calendar";
import { CreateGuardDialog } from "@/features/admin/guards/components/create-guard-dialog";
import { CreateAvailabilityDialog } from "@/features/admin/availabilities/components/create-availability-dialog";
import {
  useGuards,
  useCreateGuard,
} from "@/shared/hooks/use-guards";
import {
  useAvailabilities,
  useCreateAvailability,
} from "@/shared/hooks/use-availabilities";
import type {
  CreateGuardRequest,
  CreateAvailabilityRequest,
} from "@/shared/lib/api/types";

export default function SchedulingPage() {
  const [createGuardOpen, setCreateGuardOpen] = React.useState(false);
  const [createAvailOpen, setCreateAvailOpen] = React.useState(false);

  // ── Queries ──
  const { data: guardsData, isLoading: guardsLoading } = useGuards({
    page: 1,
    per_page: 100,
    all: 1,
  });
  const { data: availData, isLoading: availLoading } = useAvailabilities({
    page: 1,
    per_page: 100,
  });

  // ── Mutations ──
  const createGuardMutation = useCreateGuard();
  const createAvailMutation = useCreateAvailability();

  // ── Data ──
  const guards = guardsData?.data ?? [];
  const availabilities = availData?.data ?? [];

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
              Calendario
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Vista general de programación
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            onClick={() => setCreateGuardOpen(true)}
            className="bg-petroleo hover:bg-petroleo/90"
            size="sm"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Nueva Guardia
          </Button>
          <Button
            onClick={() => setCreateAvailOpen(true)}
            variant="outline"
            size="sm"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Nueva Disponibilidad
          </Button>
        </div>
      </div>

      {/* ── Calendar View ── */}
      <div className="rounded-xl border border-border/60 bg-card p-2 sm:p-4" style={{ height: "calc(100vh - 180px)", minHeight: "400px" }}>
        <SchedulingCalendar
          guards={guards}
          availabilities={availabilities}
          isLoading={guardsLoading || availLoading}
        />
      </div>

      {/* ── Dialogs ── */}
      <CreateGuardDialog
        open={createGuardOpen}
        onOpenChange={setCreateGuardOpen}
        onSubmit={handleCreateGuard}
        isLoading={createGuardMutation.isPending}
      />

      <CreateAvailabilityDialog
        open={createAvailOpen}
        onOpenChange={setCreateAvailOpen}
        onSubmit={handleCreateAvail}
        isLoading={createAvailMutation.isPending}
      />
    </div>
  );
}
