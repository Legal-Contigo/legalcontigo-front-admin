"use client";

import * as React from "react";
import { ServerPagination } from "@/shared/components/server-pagination";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { CASE_STATUS_FILTERS, type CasesFilterValue } from "@/features/admin/cases/components/cases-table";
import { SubCasesTable } from "@/features/admin/cases/components/sub-cases-table";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { useSubCasesList } from "@/shared/hooks/use-cases";

export function AdminSubCasesPage() {
    const [page, setPage] = React.useState(1);
    const [filter, setFilter] = React.useState<CasesFilterValue>("all");
    const [search, setSearch] = React.useState("");
    const debouncedSearch = useDebouncedValue(search, 300);
    const selectedFilter = CASE_STATUS_FILTERS.find((item) => item.value === filter);
    const { data, isLoading } = useSubCasesList({
        page,
        per_page: 15,
        search: debouncedSearch.trim() || undefined,
        status: selectedFilter?.backendStatus,
    });

    const subCases = data?.data ?? [];
    const pageCount = data?.last_page ?? 1;
    const paginationLinks = data?.links;

    React.useEffect(() => {
        setPage(1);
    }, [filter, search]);

    return (
        <div className="space-y-4 sm:space-y-6">
            <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Sub-casos</h1>
                <p className="text-muted-foreground text-sm">
                    Derivaciones vinculadas a un caso principal.
                </p>
            </div>

            <div className="space-y-4">
                <Tabs value={filter} onValueChange={(value) => setFilter(value as CasesFilterValue)}>
                    <div className="overflow-x-auto -mx-3 px-3 sm:mx-0 sm:px-0">
                        <TabsList className="w-max sm:w-auto">
                            {CASE_STATUS_FILTERS.map((item) => (
                                <TabsTrigger key={item.value} value={item.value} className="text-xs sm:text-sm">
                                    {item.label}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </div>

                    <TabsContent value={filter} className="mt-4">
                        <SubCasesTable
                            subCases={subCases}
                            isLoading={isLoading}
                            searchValue={search}
                            onSearchChange={setSearch}
                        />

                        {pageCount > 1 && (
                            <ServerPagination
                                pageCount={pageCount}
                                currentPage={page}
                                paginationLinks={paginationLinks}
                                onPageChange={setPage}
                                containerClassName="mt-4"
                            />
                        )}
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}