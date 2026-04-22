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

const metricBadgeClassName = "border px-1.5 sm:px-2.5 shadow-sm";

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
                        <Badge
                            variant="outline"
                            className={`${metricBadgeClassName} bg-petroleo/12 text-petroleo border-petroleo/25 dark:bg-petroleo/18 dark:text-petroleo dark:border-petroleo/30`}
                        >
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
                        <Badge
                            variant="outline"
                            className={`${metricBadgeClassName} bg-warning/18 text-warning border-warning/30 dark:bg-warning/22 dark:text-warning dark:border-warning/35`}
                        >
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
                        <Badge
                            variant="outline"
                            className={`${metricBadgeClassName} bg-info/14 text-info border-info/25 dark:bg-info/20 dark:text-info dark:border-info/30`}
                        >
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
                        <Badge
                            variant="outline"
                            className={`${metricBadgeClassName} bg-success/14 text-success border-success/25 dark:bg-success/20 dark:text-success dark:border-success/30`}
                        >
                            <CheckCircle2 className="size-3" />
                            <span className="hidden sm:inline ml-1">Cerrados</span>
                        </Badge>
                    </CardAction>
                </CardHeader>
            </Card>
        </div>
    );
}
