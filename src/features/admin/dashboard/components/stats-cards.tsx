"use client";

import { Badge } from "@/shared/components/ui/badge";
import {
    Card,
    CardAction,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { Briefcase, CheckCircle2, Clock, Shield } from "lucide-react";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useCasesStats } from "@/shared/hooks/use-cases";

export function StatsCards() {
    const { stats, isLoading } = useCasesStats();

    return (
        <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
            <Card className="border-border/60 shadow-sm overflow-hidden">
                <CardHeader>
                    <CardDescription className="text-muted-foreground text-xs sm:text-sm">Total de Casos</CardDescription>
                    <CardTitle className="text-2xl sm:text-3xl font-bold tabular-nums text-petroleo">
                        {isLoading ? <Skeleton className="h-8 w-16" /> : stats.total}
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline" className="bg-petroleo/10 text-petroleo border-petroleo/20 px-1.5 sm:px-2.5">
                            <Briefcase className="size-3" />
                            <span className="hidden sm:inline ml-1">Total</span>
                        </Badge>
                    </CardAction>
                </CardHeader>
            </Card>

            <Card className="border-border/60 shadow-sm overflow-hidden">
                <CardHeader>
                    <CardDescription className="text-muted-foreground text-xs sm:text-sm">Sin Asignar</CardDescription>
                    <CardTitle className="text-2xl sm:text-3xl font-bold tabular-nums text-petroleo">
                        {isLoading ? <Skeleton className="h-8 w-16" /> : stats.pending}
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline" className="bg-warning/15 text-warning border-warning/30 px-1.5 sm:px-2.5">
                            <Clock className="size-3" />
                            <span className="hidden sm:inline ml-1">Atención</span>
                        </Badge>
                    </CardAction>
                </CardHeader>
            </Card>

            <Card className="border-border/60 shadow-sm overflow-hidden">
                <CardHeader>
                    <CardDescription className="text-muted-foreground text-xs sm:text-sm">En Proceso</CardDescription>
                    <CardTitle className="text-2xl sm:text-3xl font-bold tabular-nums text-petroleo">
                        {isLoading ? <Skeleton className="h-8 w-16" /> : stats.inProgress}
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline" className="bg-info/10 text-info border-info/20 px-1.5 sm:px-2.5">
                            <Shield className="size-3" />
                            <span className="hidden sm:inline ml-1">Activos</span>
                        </Badge>
                    </CardAction>
                </CardHeader>
            </Card>

            <Card className="border-border/60 shadow-sm overflow-hidden">
                <CardHeader>
                    <CardDescription className="text-muted-foreground text-xs sm:text-sm">Finalizados</CardDescription>
                    <CardTitle className="text-2xl sm:text-3xl font-bold tabular-nums text-petroleo">
                        {isLoading ? <Skeleton className="h-8 w-16" /> : stats.completed}
                    </CardTitle>
                    <CardAction>
                        <Badge variant="outline" className="bg-success/10 text-success border-success/20 px-1.5 sm:px-2.5">
                            <CheckCircle2 className="size-3" />
                            <span className="hidden sm:inline ml-1">Cerrados</span>
                        </Badge>
                    </CardAction>
                </CardHeader>
            </Card>
        </div>
    );
}
