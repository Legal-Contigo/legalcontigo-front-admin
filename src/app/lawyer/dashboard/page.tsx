"use client";

import * as React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { PriorityBadge, StatusBadge } from "@/features/shared/components";
import { mockCases } from "@/shared/lib/mock-data";
import { Clock, ArrowRight, CheckCircle2, Briefcase } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { Case } from "@/shared/lib/types";

export default function LawyerDashboard() {
    const { data: session } = useSession();
    const userId = session?.user?.id;

    const [cases, setCases] = React.useState<Case[]>([]);

    React.useEffect(() => {
        // Filter cases assigned to this lawyer
        const myCases = mockCases.filter((c) => c.assigneeId === userId);
        setCases(myCases);
    }, [userId]);

    const pendingCases = cases.filter((c) => c.status !== "finalizado");
    const completedCases = cases.filter((c) => c.status === "finalizado");
    const newCases = cases.filter((c) => c.status === "asignado" && !c.receivedAt);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Mi Bandeja</h1>
                <p className="text-muted-foreground">
                    Bienvenido, {session?.user?.name}. Tienes {pendingCases.length} casos pendientes.
                </p>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Casos Pendientes
                        </CardTitle>
                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{pendingCases.length}</div>
                    </CardContent>
                </Card>
                <Card className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Nuevos por Recibir
                        </CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{newCases.length}</div>
                    </CardContent>
                </Card>
                <Card className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Casos Cerrados
                        </CardTitle>
                        <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{completedCases.length}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Pending Cases */}
            <div className="space-y-4">
                <h2 className="text-xl font-semibold">Casos Activos</h2>

                {pendingCases.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-10">
                            <Briefcase className="h-12 w-12 text-muted-foreground/50 mb-4" />
                            <p className="text-muted-foreground">No tienes casos asignados</p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                        {pendingCases.map((caseItem) => {
                            const isNew = caseItem.status === "asignado" && !caseItem.receivedAt;
                            return (
                                <Card
                                    key={caseItem.id}
                                    className={`transition-all hover:shadow-md ${isNew ? "border-blue-500/50 bg-blue-50/50 dark:bg-blue-950/20" : ""}`}
                                >
                                    <CardHeader className="pb-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <CardTitle className="text-base">{caseItem.clientName}</CardTitle>
                                                {isNew && (
                                                    <span className="flex h-2 w-2 relative">
                                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                                                    </span>
                                                )}
                                            </div>
                                            <PriorityBadge priority={caseItem.priority} />
                                        </div>
                                        <CardDescription className="font-mono text-xs">
                                            {caseItem.id}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <p className="text-sm text-muted-foreground line-clamp-2">
                                            {caseItem.description}
                                        </p>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <StatusBadge status={caseItem.status} />
                                                <span className="text-xs text-muted-foreground">
                                                    {format(caseItem.createdAt, "dd MMM", { locale: es })}
                                                </span>
                                            </div>
                                            <Button size="sm" asChild variant={isNew ? "default" : "outline"}>
                                                <Link href={`/lawyer/case/${caseItem.id}`}>
                                                    {isNew ? "Recibir Caso" : "Gestionar"}
                                                    <ArrowRight className="ml-2 h-4 w-4" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
