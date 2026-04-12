"use client";

import * as React from "react";
import { Users } from "lucide-react";
import { toast } from "sonner";

import { ClientDirectory } from "@/features/admin/clients/components/client-directory";
import { CreateClientDialog } from "@/features/admin/clients/components/create-client-dialog";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { useClients, useCreateClient } from "@/shared/hooks/use-clients";
import type { CreateClientRequest } from "@/shared/lib/api/types";

export default function ClientsPage() {
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [createOpen, setCreateOpen] = React.useState(false);
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, isLoading } = useClients({
    page,
    per_page: 15,
    search: debouncedSearch.trim() || undefined,
  });
  const createMutation = useCreateClient();

  const clients = data?.data ?? [];
  const pageCount = data?.last_page ?? 1;
  const total = data?.total;

  React.useEffect(() => {
    setPage(1);
  }, [search]);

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
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-petroleo/10">
          <Users className="h-4 w-4 sm:h-5 sm:w-5 text-petroleo" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
            Clientes
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">
            Directorio de clientes registrados
          </p>
        </div>
      </div>

      {/* Directory */}
      <ClientDirectory
        clients={clients}
        isLoading={isLoading}
        pageCount={pageCount}
        currentPage={page}
        onPageChange={setPage}
        onCreateClick={() => setCreateOpen(true)}
        total={total}
        searchValue={search}
        onSearchChange={setSearch}
      />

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
