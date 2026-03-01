"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { StatsCards } from "@/features/admin/components";
import { mockCases, getLawyers } from "@/shared/lib/mock-data";
import type { Case, Priority, CaseSubject } from "@/shared/lib/types";

const CasesTable = dynamic(
    () => import("@/features/admin/components/cases-table").then((mod) => mod.CasesTable),
    { ssr: false }
);

export default function AdminAllCasesPage() {
    const [cases, setCases] = React.useState<Case[]>(mockCases);
    const [filter, setFilter] = React.useState("all");
    const lawyers = getLawyers();

    const filteredCases = React.useMemo(() => {
        switch (filter) {
            case "pending":
                return cases.filter((c) => c.status === "por_asignar");
            case "active":
                return cases.filter(
                    (c) => c.status === "asignado" || c.status === "recibido" || c.status === "en_llamada"
                );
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
                        status: lawyerId ? "asignado" : "por_asignar",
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

    const handleChangeSubject = (caseId: string, subject: CaseSubject) => {
        setCases((prev) =>
            prev.map((c) => (c.id === caseId ? { ...c, subject } : c))
        );
    };

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Todos los Casos</h1>
                <p className="text-muted-foreground text-sm">
                    Gestiona todos los casos del sistema
                </p>
            </div>

            {/* Stats */}
            <StatsCards cases={cases} />

            {/* Cases Table with Filters */}
            <div className="space-y-4">
                <Tabs value={filter} onValueChange={setFilter}>
                    <div className="overflow-x-auto -mx-3 px-3 sm:mx-0 sm:px-0">
                    <TabsList className="w-max sm:w-auto">
                        <TabsTrigger value="all" className="text-xs sm:text-sm">
                            Todos
                            <span className="ml-1 sm:ml-2 rounded-full bg-muted px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs">
                                {cases.length}
                            </span>
                        </TabsTrigger>
                        <TabsTrigger value="pending" className="text-xs sm:text-sm">
                            <span className="hidden sm:inline">Por Asignar</span>
                            <span className="sm:hidden">Pendientes</span>
                            <span className="ml-1 sm:ml-2 rounded-full bg-amber-500/20 text-amber-600 px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs">
                                {cases.filter((c) => c.status === "por_asignar").length}
                            </span>
                        </TabsTrigger>
                        <TabsTrigger value="active" className="text-xs sm:text-sm">
                            <span className="hidden sm:inline">En Proceso</span>
                            <span className="sm:hidden">Activos</span>
                            <span className="ml-1 sm:ml-2 rounded-full bg-blue-500/20 text-blue-600 px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs">
                                {cases.filter((c) => c.status === "asignado" || c.status === "recibido" || c.status === "en_llamada").length}
                            </span>
                        </TabsTrigger>
                        <TabsTrigger value="completed" className="text-xs sm:text-sm">
                            <span className="hidden sm:inline">Finalizados</span>
                            <span className="sm:hidden">Cerrados</span>
                            <span className="ml-1 sm:ml-2 rounded-full bg-green-500/20 text-green-600 px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs">
                                {cases.filter((c) => c.status === "finalizado").length}
                            </span>
                        </TabsTrigger>
                    </TabsList>
                    </div>

                    <TabsContent value={filter} className="mt-4">
                        <CasesTable
                            cases={filteredCases}
                            lawyers={lawyers}
                            onAssignLawyer={handleAssignLawyer}
                            onChangePriority={handleChangePriority}
                            onChangeSubject={handleChangeSubject}
                        />
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
