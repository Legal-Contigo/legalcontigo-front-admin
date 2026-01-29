"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Briefcase, Clock, Users, CheckCircle2 } from "lucide-react";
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
        // active lawyers count could be calculated if we had lawyer data here, but we only have cases

        return { total, unassigned, inProgress, completed };
    }, [cases]);

    const cards = [
        {
            title: "Total Casos",
            value: stats.total,
            icon: Briefcase,
            description: "Casos registrados en total"
        },
        {
            title: "Sin Asignar",
            value: stats.unassigned,
            icon: Clock,
            description: "Requieren asignación",
            alert: stats.unassigned > 0
        },
        {
            title: "En Proceso",
            value: stats.inProgress,
            icon: Users,
            description: "Siendo atendidos actualmente"
        },
        {
            title: "Finalizados",
            value: stats.completed,
            icon: CheckCircle2,
            description: "Casos cerrados exitosamente"
        },
    ];

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {cards.map((card) => (
                <Card key={card.title} className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            {card.title}
                        </CardTitle>
                        <card.icon className={`h-4 w-4 text-muted-foreground ${card.alert ? "text-red-500" : ""}`} />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{card.value}</div>
                        <p className="text-xs text-muted-foreground">
                            {card.description}
                        </p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
