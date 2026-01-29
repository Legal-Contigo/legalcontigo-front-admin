"use client";

import * as React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { CasesTable, ChartsSection, StatsCards } from "@/features/admin/components";
import { mockCases, getLawyers } from "@/shared/lib/mock-data";
import type { Case, Priority } from "@/shared/lib/types";

export default function AdminDashboard() {
    const [cases, setCases] = React.useState<Case[]>(mockCases);
    const [filter, setFilter] = React.useState("unassigned");
    const lawyers = getLawyers();

    const filteredCases = React.useMemo(() => {
        switch (filter) {
            case "unassigned":
                return cases.filter((c) => c.status === "sin_asignar");
            case "urgent":
                return cases.filter((c) => c.priority === "alta" && c.status !== "finalizado");
            case "help":
                return cases.filter((c) => c.needsHelp);
            default:
                return cases;
        }
    }, [cases, filter]);

    const handleAssignLawyer = (caseId: string, lawyerId: string) => {
        setCases((prev) =>
            prev.map((c) =>
                c.id === caseId
                    ? {
                        ...c,
                        assigneeId: lawyerId || null,
                        status: lawyerId ? "asignado" : "sin_asignar",
                    }
                    : c
            )
        );
    };

    const handleChangePriority = (caseId: string, priority: Priority) => {
        setCases((prev) =>
            prev.map((c) => (c.id === caseId ? { ...c, priority } : c))
        );
    };

    const helpCount = cases.filter((c) => c.needsHelp).length;

    return (
        <div className="flex flex-1 flex-col gap-4">
            <div className="@container/main flex flex-1 flex-col gap-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
                        <p className="text-muted-foreground text-sm">
                            Bienvenido al panel de administración de LegalContigo
                        </p>
                    </div>
                </div>

                {/* Stats */}
                <StatsCards cases={cases} />

                {/* Charts */}
                <ChartsSection />

                {/* Cases Table */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">Casos recientes</h2>
                    </div>

                    <Tabs value={filter} onValueChange={setFilter}>
                        <TabsList className="h-9">
                            <TabsTrigger value="unassigned" className="text-xs">
                                Sin Asignar
                                <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs font-normal">
                                    {cases.filter((c) => c.status === "sin_asignar").length}
                                </span>
                            </TabsTrigger>
                            <TabsTrigger value="all" className="text-xs">Todos</TabsTrigger>
                            <TabsTrigger value="urgent" className="text-xs">
                                Urgentes
                                <span className="ml-2 rounded-full bg-red-500/10 text-red-600 px-2 py-0.5 text-xs font-normal dark:bg-red-500/20">
                                    {cases.filter((c) => c.priority === "alta" && c.status !== "finalizado").length}
                                </span>
                            </TabsTrigger>
                            {helpCount > 0 && (
                                <TabsTrigger value="help" className="text-red-600 text-xs">
                                    Necesitan Ayuda
                                    <span className="ml-2 rounded-full bg-red-500 text-white px-2 py-0.5 text-xs font-normal">
                                        {helpCount}
                                    </span>
                                </TabsTrigger>
                            )}
                        </TabsList>

                        <TabsContent value="unassigned" className="mt-4">
                            <CasesTable
                                cases={filteredCases}
                                lawyers={lawyers}
                                onAssignLawyer={handleAssignLawyer}
                                onChangePriority={handleChangePriority}
                            />
                        </TabsContent>
                        <TabsContent value="all" className="mt-4">
                            <CasesTable
                                cases={filteredCases}
                                lawyers={lawyers}
                                onAssignLawyer={handleAssignLawyer}
                                onChangePriority={handleChangePriority}
                            />
                        </TabsContent>
                        <TabsContent value="urgent" className="mt-4">
                            <CasesTable
                                cases={filteredCases}
                                lawyers={lawyers}
                                onAssignLawyer={handleAssignLawyer}
                                onChangePriority={handleChangePriority}
                            />
                        </TabsContent>
                        <TabsContent value="help" className="mt-4">
                            <CasesTable
                                cases={filteredCases}
                                lawyers={lawyers}
                                onAssignLawyer={handleAssignLawyer}
                                onChangePriority={handleChangePriority}
                            />
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </div>
    );
}
