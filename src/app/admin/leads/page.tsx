"use client";

import * as React from "react";
import { ShieldUser } from "lucide-react";

import { getLeadColumns } from "@/features/admin/leads/components/leads-table";
import { GenericDataTable } from "@/shared/components/generic-data-table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { useLeads } from "@/shared/hooks/use-leads";

type LeadValidityFilter = "all" | "valid" | "invalid";

export default function AdminLeadsPage() {
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [validityFilter, setValidityFilter] =
    React.useState<LeadValidityFilter>("all");

  const debouncedSearch = useDebouncedValue(search, 300);
  const isValidFilter =
    validityFilter === "all"
      ? undefined
      : validityFilter === "valid";

  const { data, isLoading } = useLeads({
    page,
    per_page: 15,
    search: debouncedSearch.trim() || undefined,
    is_valid: isValidFilter,
  });

  const leads = data?.data ?? [];
  const pageCount = data?.last_page ?? 1;
  const total = data?.total ?? 0;
  const validOnPage = leads.filter((lead) => lead.is_valid).length;

  React.useEffect(() => {
    setPage(1);
  }, [search, validityFilter]);

  const columns = React.useMemo(() => getLeadColumns(), []);

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-petroleo/10 sm:h-10 sm:w-10">
          <ShieldUser className="h-4 w-4 text-petroleo sm:h-5 sm:w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold tracking-tight text-petroleo sm:text-2xl">
            Leads
          </h1>
          <p className="truncate text-xs text-muted-foreground sm:text-sm">
            Clientes potenciales captados desde el formulario público.
          </p>
        </div>
      </div>

      <div className="grid gap-3 grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Válidos en página</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{validOnPage}</div>
          </CardContent>
        </Card>
      </div>

      <GenericDataTable
        columns={columns}
        data={leads}
        isLoading={isLoading}
        searchPlaceholder="Buscar lead por nombre, correo o teléfono..."
        searchValue={search}
        onSearchChange={setSearch}
        pageCount={pageCount}
        currentPage={page}
        onPageChange={setPage}
        headerActions={
          <Select
            value={validityFilter}
            onValueChange={(value) =>
              setValidityFilter(value as LeadValidityFilter)
            }
          >
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="valid">Válidos</SelectItem>
              <SelectItem value="invalid">Pendientes</SelectItem>
            </SelectContent>
          </Select>
        }
      />
    </div>
  );
}
