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

const ChartsSection = dynamic(
    () => import("@/features/admin/components/charts-section").then((mod) => mod.ChartsSection),
    { ssr: false }
);

export default function AdminDashboard() {
    const [cases, setCases] = React.useState<Case[]>(mockCases);
    const [filter, setFilter] = React.useState("pending");
    const lawyers = getLawyers();

    const filteredCases = React.useMemo(() => {
        switch (filter) {
            case "pending":
                return cases.filter((c) => c.status === "por_asignar");
            case "active":
                return cases.filter(
                    (c) => c.status === "asignado" || c.status === "recibido" || c.status === "en_llamada"
                );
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

    const helpCount = cases.filter((c) => c.needsHelp).length;
    const pendingCount = cases.filter((c) => c.status === "por_asignar").length;
    const activeCount = cases.filter(
        (c) => c.status === "asignado" || c.status === "recibido" || c.status === "en_llamada"
    ).length;
    const urgentCount = cases.filter((c) => c.priority === "alta" && c.status !== "finalizado").length;

    return (
        <div className="flex flex-1 flex-col gap-4">
            <div className="@container/main flex flex-1 flex-col gap-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Bandeja de Entrada</h1>
                        <p className="text-muted-foreground text-sm">
                            Triaje, clasificación y asignación de asesorías — Panel Administrador
                        </p>
                    </div>
                </div>

                {/* Stats */}
                <StatsCards cases={cases} />

                {/* Charts */}
                <ChartsSection />

                {/* Cases Table - Bandeja General */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">Gestión de Casos</h2>
                    </div>

                    <Tabs value={filter} onValueChange={setFilter}>
                        <TabsList className="h-9">
                            <TabsTrigger value="pending" className="text-xs">
                                Bandeja
                                {pendingCount > 0 && (
                                    <span className="ml-2 rounded-full bg-amber-500/20 text-amber-600 px-2 py-0.5 text-xs font-normal">
                                        {pendingCount}
                                    </span>
                                )}
                            </TabsTrigger>
                            <TabsTrigger value="active" className="text-xs">
                                En Proceso
                                {activeCount > 0 && (
                                    <span className="ml-2 rounded-full bg-blue-500/10 text-blue-600 px-2 py-0.5 text-xs font-normal">
                                        {activeCount}
                                    </span>
                                )}
                            </TabsTrigger>
                            <TabsTrigger value="all" className="text-xs">Todos</TabsTrigger>
                            <TabsTrigger value="urgent" className="text-xs">
                                Urgentes
                                {urgentCount > 0 && (
                                    <span className="ml-2 rounded-full bg-red-500/10 text-red-600 px-2 py-0.5 text-xs font-normal dark:bg-red-500/20">
                                        {urgentCount}
                                    </span>
                                )}
                            </TabsTrigger>
                            {helpCount > 0 && (
                                <TabsTrigger value="help" className="text-red-600 text-xs">
                                    🚨 Escalamientos
                                    <span className="ml-2 rounded-full bg-red-500 text-white px-2 py-0.5 text-xs font-normal">
                                        {helpCount}
                                    </span>
                                </TabsTrigger>
                            )}
                        </TabsList>

                        <TabsContent value="pending" className="mt-4">
                            <CasesTable
                                cases={filteredCases}
                                lawyers={lawyers}
                                onAssignLawyer={handleAssignLawyer}
                                onChangePriority={handleChangePriority}
                                onChangeSubject={handleChangeSubject}
                            />
                        </TabsContent>
                        <TabsContent value="active" className="mt-4">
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
