"use client";

import * as React from "react";
import { Plus, Users } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { GenericDataTable } from "@/shared/components/generic-data-table";
import { clientColumns } from "@/features/admin/components/clients-table";
import { CreateClientDialog } from "@/features/admin/components/create-client-dialog";
import { useClients, useCreateClient } from "@/shared/hooks/use-clients";
import type { CreateClientRequest } from "@/shared/lib/api/types";

export default function ClientsPage() {
  const [page, setPage] = React.useState(1);
  const [createOpen, setCreateOpen] = React.useState(false);

  const { data, isLoading } = useClients({ page, per_page: 15 });
  const createMutation = useCreateClient();

  const clients = data?.data ?? [];
  const pageCount = data?.last_page ?? 1;

  function handleCreateClient(values: CreateClientRequest) {
    createMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Cliente creado exitosamente");
        setCreateOpen(false);
      },
      onError: (error) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Error al crear el cliente",
        );
      },
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-petroleo/10">
          <Users className="h-5 w-5 text-petroleo" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-petroleo">
            Clientes
          </h1>
          <p className="text-sm text-muted-foreground">
            Gestión de clientes registrados en la plataforma
          </p>
        </div>
      </div>

      {/* Tabla */}
      <GenericDataTable
        columns={clientColumns}
        data={clients}
        isLoading={isLoading}
        searchPlaceholder="Buscar por nombre, email..."
        searchColumn="name"
        pageCount={pageCount}
        currentPage={page}
        onPageChange={setPage}
        headerActions={
          <Button
            onClick={() => setCreateOpen(true)}
            className="bg-petroleo hover:bg-petroleo/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Cliente
          </Button>
        }
      />

      {/* Diálogo de creación */}
      <CreateClientDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreateClient}
        isLoading={createMutation.isPending}
      />
    </div>
  );
}
