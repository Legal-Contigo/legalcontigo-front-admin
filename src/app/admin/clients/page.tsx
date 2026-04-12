"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Users } from "lucide-react";

import { ClientDirectory } from "@/features/admin/clients/components/client-directory";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { useClients } from "@/shared/hooks/use-clients";

export default function ClientsPage() {
  const router = useRouter();
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, isLoading } = useClients({
    page,
    per_page: 15,
    search: debouncedSearch.trim() || undefined,
  });

  const clients = data?.data ?? [];
  const pageCount = data?.last_page ?? 1;
  const total = data?.total;

  React.useEffect(() => {
    setPage(1);
  }, [search]);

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
        onCreateClick={() => router.push("/admin/clients/new")}
        total={total}
        searchValue={search}
        onSearchChange={setSearch}
      />
    </div>
  );
}
