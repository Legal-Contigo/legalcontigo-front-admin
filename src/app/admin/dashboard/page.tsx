"use client";

import * as React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { CasesTable, StatsCards } from "@/features/admin/components";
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
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                <p className="text-muted-foreground">
                    Bienvenido al panel de administración de LegalContigo
                </p>
            </div>

            {/* Stats */}
            <StatsCards cases={cases} />

            {/* Cases Table */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold">Gestión de Casos</h2>
                </div>

                <Tabs value={filter} onValueChange={setFilter}>
                    <TabsList>
                        <TabsTrigger value="unassigned">
                            Sin Asignar
                            <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">
                                {cases.filter((c) => c.status === "sin_asignar").length}
                            </span>
                        </TabsTrigger>
                        <TabsTrigger value="all">Todos</TabsTrigger>
                        <TabsTrigger value="urgent">
                            Urgentes
                            <span className="ml-2 rounded-full bg-red-500/20 text-red-600 px-2 py-0.5 text-xs">
                                {cases.filter((c) => c.priority === "alta" && c.status !== "finalizado").length}
                            </span>
                        </TabsTrigger>
                        {helpCount > 0 && (
                            <TabsTrigger value="help" className="text-red-600">
                                Necesitan Ayuda
                                <span className="ml-2 rounded-full bg-red-500 text-white px-2 py-0.5 text-xs">
                                    {helpCount}
                                </span>
                            </TabsTrigger>
                        )}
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
