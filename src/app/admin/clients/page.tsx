"use client";

import * as React from "react";
import { Users } from "lucide-react";
import { toast } from "sonner";

import { ClientDirectory } from "@/features/admin/components/client-directory";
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
  const total = data?.total;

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
    <div className="flex flex-col h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="flex items-center gap-3 pb-3 sm:pb-4 shrink-0">
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-petroleo/10">
          <Users className="h-4 w-4 sm:h-5 sm:w-5 text-petroleo" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
            Clientes
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Directorio de clientes registrados
          </p>
        </div>
      </div>

      {/* Directory */}
      <div className="flex-1 min-h-0">
        <ClientDirectory
          clients={clients}
          isLoading={isLoading}
          pageCount={pageCount}
          currentPage={page}
          onPageChange={setPage}
          onCreateClick={() => setCreateOpen(true)}
          total={total}
        />
      </div>

      {/* Create Dialog */}
      <CreateClientDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreateClient}
        isLoading={createMutation.isPending}
      />
    </div>
  );
}
