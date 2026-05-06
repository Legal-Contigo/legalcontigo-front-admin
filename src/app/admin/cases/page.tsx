"use client";

import * as React from "react";
import { Button } from "@/shared/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { StatsCards } from "@/features/admin/dashboard/components";
import { CASE_STATUS_FILTERS, CasesTable, type CasesFilterValue } from "@/features/admin/cases/components/cases-table";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { useCasesList, useCasesStats } from "@/shared/hooks/use-cases";

export default function AdminAllCasesPage() {
    const [page, setPage] = React.useState(1);
    const [filter, setFilter] = React.useState<CasesFilterValue>("all");
    const [search, setSearch] = React.useState("");
    const debouncedSearch = useDebouncedValue(search, 300);
    const selectedFilter = CASE_STATUS_FILTERS.find((item) => item.value === filter);
    const { stats } = useCasesStats();
    const { data, isLoading } = useCasesList({
        page,
        per_page: 15,
        search: debouncedSearch.trim() || undefined,
        status: selectedFilter?.backendStatus,
    });

    const cases = data?.data ?? [];
    const pageCount = data?.last_page ?? 1;

    React.useEffect(() => {
        setPage(1);
    }, [filter, search]);

    const tabCountByFilter = React.useMemo(() => ({
        all: stats.total,
        pending: stats.pending,
        assigned: undefined,
        received: undefined,
        "in-call": undefined,
        completed: stats.completed,
    }), [stats.completed, stats.pending, stats.total]);

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Casos Principales</h1>
                <p className="text-muted-foreground text-sm">
                </p>
            </div>

            {/* Stats */}
            <StatsCards />

            {/* Cases Table with Filters */}
            <div className="space-y-4">
                <Tabs value={filter} onValueChange={(value) => setFilter(value as CasesFilterValue)}>
                    <div className="overflow-x-auto -mx-3 px-3 sm:mx-0 sm:px-0">
                    <TabsList className="w-max sm:w-auto">
                        {CASE_STATUS_FILTERS.map((item) => (
                            <TabsTrigger key={item.value} value={item.value} className="text-xs sm:text-sm">
                                {item.label}
                                {tabCountByFilter[item.value] != null && (
                                    <span className="ml-1 sm:ml-2 rounded-full bg-muted px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs">
                                        {tabCountByFilter[item.value]}
                                    </span>
                                )}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                    </div>

                    <TabsContent value={filter} className="mt-4">
                        <CasesTable cases={cases} isLoading={isLoading} searchValue={search} onSearchChange={setSearch} />

                        {pageCount > 1 && (
                            <div className="mt-4 flex items-center justify-between gap-3">
                                <p className="text-sm text-muted-foreground">
                                    Página {page} de {pageCount}
                                </p>
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((current) => Math.max(current - 1, 1))}>
                                        Anterior
                                    </Button>
                                    <Button variant="outline" size="sm" disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(current + 1, pageCount))}>
                                        Siguiente
                                    </Button>
                                </div>
                            </div>
                        )}
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
