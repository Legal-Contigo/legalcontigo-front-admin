"use client";

import * as React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { CasesTable, StatsCards } from "@/features/admin/components";
import { mockCases, getLawyers } from "@/shared/lib/mock-data";
import type { Case, Priority } from "@/shared/lib/types";

export default function AdminAllCasesPage() {
    const [cases, setCases] = React.useState<Case[]>(mockCases);
    const [filter, setFilter] = React.useState("all");
    const lawyers = getLawyers();

    const filteredCases = React.useMemo(() => {
        switch (filter) {
            case "unassigned":
                return cases.filter((c) => c.status === "sin_asignar");
            case "assigned":
                return cases.filter((c) => c.status === "asignado" || c.status === "agendando");
            case "completed":
                return cases.filter((c) => c.status === "finalizado");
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

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Todos los Casos</h1>
                <p className="text-muted-foreground">
                    Gestiona todos los casos del sistema
                </p>
            </div>

            {/* Stats */}
            <StatsCards cases={cases} />

            {/* Cases Table with Filters */}
            <div className="space-y-4">
                <Tabs value={filter} onValueChange={setFilter}>
                    <TabsList>
                        <TabsTrigger value="all">
                            Todos
                            <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">
                                {cases.length}
                            </span>
                        </TabsTrigger>
                        <TabsTrigger value="unassigned">
                            Sin Asignar
                            <span className="ml-2 rounded-full bg-gray-500/20 text-gray-600 px-2 py-0.5 text-xs">
                                {cases.filter((c) => c.status === "sin_asignar").length}
                            </span>
                        </TabsTrigger>
                        <TabsTrigger value="assigned">
                            En Proceso
                            <span className="ml-2 rounded-full bg-blue-500/20 text-blue-600 px-2 py-0.5 text-xs">
                                {cases.filter((c) => c.status === "asignado" || c.status === "agendando").length}
                            </span>
                        </TabsTrigger>
                        <TabsTrigger value="completed">
                            Finalizados
                            <span className="ml-2 rounded-full bg-green-500/20 text-green-600 px-2 py-0.5 text-xs">
                                {cases.filter((c) => c.status === "finalizado").length}
                            </span>
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value={filter} className="mt-4">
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
    );
}
