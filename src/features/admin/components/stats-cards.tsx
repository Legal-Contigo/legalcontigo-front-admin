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
import { Briefcase, CheckCircle2, Clock, Users } from "lucide-react";
import type { Case } from "@/shared/lib/types";

interface StatsCardsProps {
    cases: Case[];
}

export function StatsCards({ cases }: StatsCardsProps) {
    const stats = React.useMemo(() => {
        const total = cases.length;
        const unassigned = cases.filter((c) => c.status === "sin_asignar").length;
        const inProgress = cases.filter((c) => c.status === "asignado" || c.status === "agendando").length;
        const completed = cases.filter((c) => c.status === "finalizado").length;

        return { total, unassigned, inProgress, completed };
    }, [cases]);

    return (
        <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid gap-4 md:grid-cols-2 lg:grid-cols-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:shadow-xs">
            <Card>
                <CardHeader>
                    <CardDescription>Total de Casos</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums">
                        {stats.total}
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline">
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

            <Card>
                <CardHeader>
                    <CardDescription>Sin Asignar</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums">
                        {stats.unassigned}
                    </CardTitle>
                    <CardAction>
                        <Badge variant={stats.unassigned > 0 ? "destructive" : "outline"}>
                            <Clock className="mr-1 size-3" />
                            {stats.unassigned > 0 ? "Atención" : "Al día"}
                        </Badge>
                    </CardAction>
                </CardHeader>
                <CardFooter>
                    <div className="text-muted-foreground text-sm">
                        Requieren asignación inmediata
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
                            <Users className="mr-1 size-3" />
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
                        Casos completados con éxito
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
}
