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
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-border/60 shadow-sm">
                <CardHeader>
                    <CardDescription className="text-muted-foreground">Total de Casos</CardDescription>
                    <CardTitle className="text-3xl font-bold tabular-nums text-petroleo">
                        {stats.total}
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline" className="bg-petroleo/10 text-petroleo border-petroleo/20">
                            <Briefcase className="mr-1 size-3" />
                            Total
                        </Badge>
                    </CardAction>
                </CardHeader>
                <CardFooter>
                    <div className="text-muted-foreground text-sm">
                        Casos registrados en la plataforma
                    </div>
                </CardFooter>
            </Card>

            <Card className="border-border/60 shadow-sm">
                <CardHeader>
                    <CardDescription className="text-muted-foreground">Sin Asignar</CardDescription>
                    <CardTitle className="text-3xl font-bold tabular-nums text-petroleo">
                        {stats.pending}
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline" className="bg-warning/15 text-warning border-warning/30">
                            <Clock className="mr-1 size-3" />
                            Atención
                        </Badge>
                    </CardAction>
                </CardHeader>
                <CardFooter>
                    <div className="text-muted-foreground text-sm">
                        Requieren asignación inmediata
                    </div>
                </CardFooter>
            </Card>

            <Card className="border-border/60 shadow-sm">
                <CardHeader>
                    <CardDescription className="text-muted-foreground">En Proceso</CardDescription>
                    <CardTitle className="text-3xl font-bold tabular-nums text-petroleo">
                        {stats.inProgress}
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline" className="bg-info/10 text-info border-info/20">
                            <Shield className="mr-1 size-3" />
                            Activos
                        </Badge>
                    </CardAction>
                </CardHeader>
                <CardFooter>
                    <div className="text-muted-foreground text-sm">
                        Casos siendo atendidos
                    </div>
                </CardFooter>
            </Card>

            <Card className="border-border/60 shadow-sm">
                <CardHeader>
                    <CardDescription className="text-muted-foreground">Finalizados</CardDescription>
                    <CardTitle className="text-3xl font-bold tabular-nums text-petroleo">
                        {stats.completed}
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                            <CheckCircle2 className="mr-1 size-3" />
                            Cerrados
                        </Badge>
                    </CardAction>
                </CardHeader>
                <CardFooter>
                    <div className="text-muted-foreground text-sm">
                        Casos completados con éxito
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
}
