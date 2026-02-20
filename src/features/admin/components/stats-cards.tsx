"use client";

import * as React from "react";
import { Badge } from "@/shared/components/ui/badge";
import {
    Card,
    CardAction,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { Briefcase, CheckCircle2, Clock, Shield, AlertTriangle, UserCheck } from "lucide-react";
import type { Case, User } from "@/shared/lib/types";
import { getOnDutyLawyers } from "@/shared/lib/mock-data";

interface StatsCardsProps {
    cases: Case[];
}

export function StatsCards({ cases }: StatsCardsProps) {
    const onDutyLawyers = getOnDutyLawyers();

    const stats = React.useMemo(() => {
        const total = cases.length;
        const pending = cases.filter((c) => c.status === "por_asignar").length;
        const inProgress = cases.filter(
            (c) => c.status === "asignado" || c.status === "recibido" || c.status === "en_llamada"
        ).length;
        const completed = cases.filter((c) => c.status === "finalizado").length;
        const escalated = cases.filter((c) => c.needsHelp).length;

        return { total, pending, inProgress, completed, escalated };
    }, [cases]);

    return (
        <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid gap-4 md:grid-cols-2 lg:grid-cols-5 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:shadow-xs">
            <Card>
                <CardHeader>
                    <CardDescription>Bandeja General</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums">
                        {stats.pending}
                    </CardTitle>
                    <CardAction>
                        <Badge variant={stats.pending > 0 ? "destructive" : "outline"}>
                            <Clock className="mr-1 size-3" />
                            {stats.pending > 0 ? "Pendientes" : "Al día"}
                        </Badge>
                    </CardAction>
                </CardHeader>
                <CardFooter>
                    <div className="text-muted-foreground text-sm">
                        Casos por clasificar y asignar
                    </div>
                </CardFooter>
            </Card>

            <Card>
                <CardHeader>
                    <CardDescription>En Proceso</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums">
                        {stats.inProgress}
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline">
                            <Briefcase className="mr-1 size-3" />
                            Activos
                        </Badge>
                    </CardAction>
                </CardHeader>
                <CardFooter>
                    <div className="text-muted-foreground text-sm">
                        Siendo atendidos por abogados
                    </div>
                </CardFooter>
            </Card>

            <Card>
                <CardHeader>
                    <CardDescription>Finalizados</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums">
                        {stats.completed}
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline">
                            <CheckCircle2 className="mr-1 size-3" />
                            Cerrados
                        </Badge>
                    </CardAction>
                </CardHeader>
                <CardFooter>
                    <div className="text-muted-foreground text-sm">
                        Con reporte entregado
                    </div>
                </CardFooter>
            </Card>

            <Card>
                <CardHeader>
                    <CardDescription>Abogados en Guardia</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums">
                        {onDutyLawyers.length}
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30">
                            <UserCheck className="mr-1 size-3" />
                            Disponibles
                        </Badge>
                    </CardAction>
                </CardHeader>
                <CardFooter>
                    <div className="text-muted-foreground text-sm">
                        Listos para recibir casos
                    </div>
                </CardFooter>
            </Card>

            {stats.escalated > 0 && (
                <Card className="border-red-500/30">
                    <CardHeader>
                        <CardDescription>Escalamientos</CardDescription>
                        <CardTitle className="text-2xl font-semibold tabular-nums text-red-600">
                            {stats.escalated}
                        </CardTitle>
                        <CardAction>
                            <Badge variant="destructive">
                                <AlertTriangle className="mr-1 size-3" />
                                Urgente
                            </Badge>
                        </CardAction>
                    </CardHeader>
                    <CardFooter>
                        <div className="text-red-600 text-sm font-medium">
                            Abogados solicitaron ayuda del Master
                        </div>
                    </CardFooter>
                </Card>
            )}
        </div>
    );
}
