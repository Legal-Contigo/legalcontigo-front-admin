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
import { useLawyerCases } from "@/shared/hooks/use-cases";
import { Clock, ArrowRight, CheckCircle2, Briefcase, Eye, Phone } from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

export default function LawyerDashboard() {
    const { data: session } = useSession();
    const userId = session?.user?.id;
    const userRole = session?.user?.role;

    const { cases } = useLawyerCases(userId, userRole);

    const pendingCases = cases.filter((c) => c.status !== "finalizado");
    const completedCases = cases.filter((c) => c.status === "finalizado");
    const newCases = cases.filter((c) => c.status === "asignado" && !c.receivedAt);
    const inCallCases = cases.filter((c) => c.status === "en_llamada");

    return (
        <div className="flex flex-1 flex-col gap-4 sm:gap-6">
            <div className="@container/main flex flex-1 flex-col gap-4 sm:gap-6">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Mi Bandeja</h1>
                        <p className="text-muted-foreground text-xs sm:text-sm">
                            Bienvenido, {session?.user?.name}. Tienes {pendingCases.length} casos pendientes.
                        </p>
                    </div>
                    <Button variant="outline" size="sm" asChild className="hidden sm:flex">
                        <Link href="/lawyer/cases">
                            Ver historial
                            <ArrowRight className="ml-2 h-3 w-3" />
                        </Link>
                    </Button>
                </div>

                {/* Stats */}
                <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:shadow-xs">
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
                                    {newCases.length > 0 ? "Acción" : "Al día"}
                                </Badge>
                            </CardAction>
                        </CardHeader>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardDescription>En Llamada</CardDescription>
                            <CardTitle className="text-2xl font-semibold tabular-nums">
                                {inCallCases.length}
                            </CardTitle>
                            <CardAction>
                                <Badge variant={inCallCases.length > 0 ? "secondary" : "outline"}>
                                    <Phone className="mr-1 size-3" />
                                    En curso
                                </Badge>
                            </CardAction>
                        </CardHeader>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardDescription>Finalizados</CardDescription>
                            <CardTitle className="text-2xl font-semibold tabular-nums">
                                {completedCases.length}
                            </CardTitle>
                            <CardAction>
                                <Badge variant="outline">
                                    <CheckCircle2 className="mr-1 size-3" />
                                    Total
                                </Badge>
                            </CardAction>
                        </CardHeader>
                    </Card>
                </div>

                {/* New Cases Attention */}
                {newCases.length > 0 && (
                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            <span className="flex h-2 w-2 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
                            </span>
                            <h2 className="text-lg font-semibold">Nuevos — Requieren acción</h2>
                        </div>
                        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                            {newCases.map((caseItem) => (
                                <Card
                                    key={caseItem.id}
                                    className="border-blue-500/50 bg-blue-50/50 dark:bg-blue-950/20 transition-all hover:shadow-md hover:border-blue-500"
                                >
                                    <CardHeader className="pb-3">
                                        <div className="flex items-center justify-between">
                                            <CardTitle className="text-base font-semibold">{caseItem.clientName}</CardTitle>
                                            <PriorityBadge priority={caseItem.priority} />
                                        </div>
                                        <CardDescription className="font-mono text-xs">
                                            {caseItem.id} · {caseItem.subject ?? "Sin clasificar"}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <p className="text-sm text-muted-foreground line-clamp-2">
                                            {caseItem.description}
                                        </p>
                                        <div className="flex items-center justify-between pt-1">
                                            <span className="text-xs text-muted-foreground">
                                                Hace {formatDistanceToNow(caseItem.createdAt, { locale: es })}
                                            </span>
                                            <Button size="sm" asChild className="h-8 text-xs bg-blue-600 hover:bg-blue-700">
                                                <Link href={`/lawyer/case/${caseItem.id}`}>
                                                    Recibir caso
                                                    <ArrowRight className="ml-1.5 h-3 w-3" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {/* Active Cases (not new, not finalized) */}
                <div className="space-y-3">
                    <h2 className="text-lg font-semibold">Casos en progreso</h2>
                    {pendingCases.filter((c) => !(c.status === "asignado" && !c.receivedAt)).length === 0 ? (
                        <Card className="bg-muted/50">
                            <CardContent className="flex flex-col items-center justify-center py-10">
                                <Briefcase className="h-12 w-12 text-muted-foreground/50 mb-4" />
                                <p className="text-muted-foreground">No tienes casos en progreso</p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                            {pendingCases
                                .filter((c) => !(c.status === "asignado" && !c.receivedAt))
                                .map((caseItem) => (
                                    <Card
                                        key={caseItem.id}
                                        className={`transition-all hover:shadow-md ${
                                            caseItem.needsHelp
                                                ? "border-orange-400/60 bg-orange-50/50 dark:bg-orange-950/20"
                                                : ""
                                        }`}
                                    >
                                        <CardHeader className="pb-3">
                                            <div className="flex items-center justify-between">
                                                <CardTitle className="text-base font-semibold">{caseItem.clientName}</CardTitle>
                                                <PriorityBadge priority={caseItem.priority} />
                                            </div>
                                            <CardDescription className="font-mono text-xs">
                                                {caseItem.id} · {caseItem.subject ?? "Sin clasificar"}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            <p className="text-sm text-muted-foreground line-clamp-2">
                                                {caseItem.description}
                                            </p>
                                            {caseItem.scheduledCallAt && (
                                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/60 rounded-md px-2 py-1.5 w-fit">
                                                    <Phone className="h-3 w-3" />
                                                    Llamada: {format(caseItem.scheduledCallAt, "dd MMM · HH:mm", { locale: es })}
                                                </div>
                                            )}
                                            {caseItem.needsHelp && (
                                                <div className="flex items-center gap-1.5 text-xs text-orange-600 dark:text-orange-400 font-medium">
                                                    <span className="flex h-1.5 w-1.5 rounded-full bg-orange-500" />
                                                    Requiere ayuda del Master
                                                </div>
                                            )}
                                            <div className="flex items-center justify-between pt-1">
                                                <StatusBadge status={caseItem.status} />
                                                <Button size="sm" asChild variant="outline" className="h-8 text-xs">
                                                    <Link href={`/lawyer/case/${caseItem.id}`}>
                                                        Gestionar
                                                        <ArrowRight className="ml-1.5 h-3 w-3" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                        </div>
                    )}
                </div>

                {/* Recently Completed */}
                {completedCases.length > 0 && (
                    <div className="space-y-3">
                        <h2 className="text-lg font-semibold text-muted-foreground">
                            Finalizados recientemente
                        </h2>
                        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                            {completedCases.slice(0, 3).map((caseItem) => (
                                <Card key={caseItem.id} className="opacity-75 hover:opacity-100 transition-all">
                                    <CardHeader className="pb-3">
                                        <div className="flex items-center justify-between">
                                            <CardTitle className="text-base font-semibold">{caseItem.clientName}</CardTitle>
                                            <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50 dark:bg-green-950/30 text-xs">
                                                <CheckCircle2 className="mr-1 h-3 w-3" />
                                                Finalizado
                                            </Badge>
                                        </div>
                                        <CardDescription className="font-mono text-xs">
                                            {caseItem.id} · {caseItem.subject ?? "Sin clasificar"}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs text-muted-foreground">
                                                Cerrado {caseItem.closedAt ? format(caseItem.closedAt, "dd MMM yyyy", { locale: es }) : "—"}
                                            </span>
                                            <Button size="sm" asChild variant="ghost" className="h-8 text-xs">
                                                <Link href={`/lawyer/case/${caseItem.id}`}>
                                                    Ver detalle
                                                    <ArrowRight className="ml-1.5 h-3 w-3" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
