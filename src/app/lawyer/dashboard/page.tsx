"use client";

import * as React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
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
        <div className="flex flex-1 flex-col gap-4">
            <div className="@container/main flex flex-1 flex-col gap-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Mi Bandeja</h1>
                        <p className="text-muted-foreground text-xs sm:text-sm">
                            Bienvenido, {session?.user?.name}. Tienes {pendingCases.length} casos pendientes.
                        </p>
                    </div>
                </div>

                {/* Stats */}
                <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-3 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:shadow-xs">
                    <Card>
                        <CardHeader>
                            <CardDescription>Casos Pendientes</CardDescription>
                            <CardTitle className="text-2xl font-semibold tabular-nums">
                                {pendingCases.length}
                            </CardTitle>
                            <CardAction>
                                <Badge variant="outline">
                                    <Briefcase className="mr-1 size-3" />
                                    Activos
                                </Badge>
                            </CardAction>
                        </CardHeader>
                        <CardContent>
                            <div className="text-muted-foreground text-sm">
                                Casos requieren tu atención
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardDescription>Nuevos por Recibir</CardDescription>
                            <CardTitle className="text-2xl font-semibold tabular-nums">
                                {newCases.length}
                            </CardTitle>
                            <CardAction>
                                <Badge variant={newCases.length > 0 ? "destructive" : "outline"}>
                                    <Clock className="mr-1 size-3" />
                                    {newCases.length > 0 ? "Nuevos" : "Al día"}
                                </Badge>
                            </CardAction>
                        </CardHeader>
                        <CardContent>
                            <div className="text-muted-foreground text-sm">
                                Asignados recientemente
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardDescription>Casos Cerrados</CardDescription>
                            <CardTitle className="text-2xl font-semibold tabular-nums">
                                {completedCases.length}
                            </CardTitle>
                            <CardAction>
                                <Badge variant="outline">
                                    <CheckCircle2 className="mr-1 size-3" />
                                    Histórico
                                </Badge>
                            </CardAction>
                        </CardHeader>
                        <CardContent>
                            <div className="text-muted-foreground text-sm">
                                Total finalizados con éxito
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Pending Cases */}
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold">Casos Activos</h2>

                    {pendingCases.length === 0 ? (
                        <Card className="bg-muted/50">
                            <CardContent className="flex flex-col items-center justify-center py-10">
                                <Briefcase className="h-12 w-12 text-muted-foreground/50 mb-4" />
                                <p className="text-muted-foreground">No tienes casos asignados</p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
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
                                                    <CardTitle className="text-base font-semibold">{caseItem.clientName}</CardTitle>
                                                    {isNew && (
                                                        <span className="flex h-2 w-2 relative">
                                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                                            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                                                        </span>
                                                    )}
                                                </div>
                                                <PriorityBadge priority={caseItem.priority} />
                                            </div>
                                            <CardDescription className="font-mono text-xs truncate">
                                                {caseItem.id}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <p className="text-sm text-muted-foreground line-clamp-2 min-h-10">
                                                {caseItem.description}
                                            </p>
                                            <div className="flex items-center justify-between pt-2">
                                                <div className="flex items-center gap-2">
                                                    <StatusBadge status={caseItem.status} />
                                                    <span className="text-xs text-muted-foreground">
                                                        {format(caseItem.createdAt, "dd MMM", { locale: es })}
                                                    </span>
                                                </div>
                                                <Button size="sm" asChild variant={isNew ? "default" : "outline"} className="h-8 text-xs">
                                                    <Link href={`/lawyer/case/${caseItem.id}`}>
                                                        {isNew ? "Recibir" : "Gestionar"}
                                                        <ArrowRight className="ml-2 h-3 w-3" />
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
        </div>
    );
}
