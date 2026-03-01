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
import { Briefcase, CheckCircle2, Clock, Shield } from "lucide-react";
import type { Case } from "@/shared/lib/types";

interface StatsCardsProps {
    cases: Case[];
}

export function StatsCards({ cases }: StatsCardsProps) {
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
        <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
            <Card className="border-border/60 shadow-sm overflow-hidden">
                <CardHeader>
                    <CardDescription className="text-muted-foreground text-xs sm:text-sm">Total de Casos</CardDescription>
                    <CardTitle className="text-2xl sm:text-3xl font-bold tabular-nums text-petroleo">
                        {stats.total}
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline" className="bg-petroleo/10 text-petroleo border-petroleo/20 px-1.5 sm:px-2.5">
                            <Briefcase className="size-3" />
                            <span className="hidden sm:inline ml-1">Total</span>
                        </Badge>
                    </CardAction>
                </CardHeader>
                <CardFooter>
                    <div className="text-muted-foreground text-xs sm:text-sm hidden sm:block">
                        Casos registrados en la plataforma
                    </div>
                </CardFooter>
            </Card>

            <Card className="border-border/60 shadow-sm overflow-hidden">
                <CardHeader>
                    <CardDescription className="text-muted-foreground text-xs sm:text-sm">Sin Asignar</CardDescription>
                    <CardTitle className="text-2xl sm:text-3xl font-bold tabular-nums text-petroleo">
                        {stats.pending}
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline" className="bg-warning/15 text-warning border-warning/30 px-1.5 sm:px-2.5">
                            <Clock className="size-3" />
                            <span className="hidden sm:inline ml-1">Atención</span>
                        </Badge>
                    </CardAction>
                </CardHeader>
                <CardFooter>
                    <div className="text-muted-foreground text-xs sm:text-sm hidden sm:block">
                        Requieren asignación inmediata
                    </div>
                </CardFooter>
            </Card>

            <Card className="border-border/60 shadow-sm overflow-hidden">
                <CardHeader>
                    <CardDescription className="text-muted-foreground text-xs sm:text-sm">En Proceso</CardDescription>
                    <CardTitle className="text-2xl sm:text-3xl font-bold tabular-nums text-petroleo">
                        {stats.inProgress}
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline" className="bg-info/10 text-info border-info/20 px-1.5 sm:px-2.5">
                            <Shield className="size-3" />
                            <span className="hidden sm:inline ml-1">Activos</span>
                        </Badge>
                    </CardAction>
                </CardHeader>
                <CardFooter>
                    <div className="text-muted-foreground text-xs sm:text-sm hidden sm:block">
                        Casos siendo atendidos
                    </div>
                </CardFooter>
            </Card>

            <Card className="border-border/60 shadow-sm overflow-hidden">
                <CardHeader>
                    <CardDescription className="text-muted-foreground text-xs sm:text-sm">Finalizados</CardDescription>
                    <CardTitle className="text-2xl sm:text-3xl font-bold tabular-nums text-petroleo">
                        {stats.completed}
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline" className="bg-success/10 text-success border-success/20 px-1.5 sm:px-2.5">
                            <CheckCircle2 className="size-3" />
                            <span className="hidden sm:inline ml-1">Cerrados</span>
                        </Badge>
                    </CardAction>
                </CardHeader>
                <CardFooter>
                    <div className="text-muted-foreground text-xs sm:text-sm hidden sm:block">
                        Casos completados con éxito
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
}
