"use client";

import * as React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { PriorityBadge, StatusBadge, SubjectBadge } from "@/features/shared/components";
import { useLawyerCases } from "@/shared/hooks/use-cases";
import {
    Eye,
    Briefcase,
    ArrowLeft,
    Phone,
    AlertTriangle,
    CheckCircle2,
    ArrowRight,
    Clock,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

export default function LawyerCasesPage() {
    const { data: session } = useSession();
    const userId = session?.user?.id;
    const userRole = session?.user?.role;

    const { cases } = useLawyerCases(userId, userRole);
    const isAdminDemo = userRole === "admin" || userRole === "sin_rol";
    const [filter, setFilter] = React.useState("active");

    const activeCases = cases.filter((c) => c.status !== "finalizado");
    const completedCases = cases.filter((c) => c.status === "finalizado");

    const filteredCases = React.useMemo(() => {
        switch (filter) {
            case "active":
                return activeCases;
            case "completed":
                return completedCases;
            default:
                return cases;
        }
    }, [cases, activeCases, completedCases, filter]);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" asChild className="h-8 w-8">
                        <Link href="/lawyer/dashboard">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Mis Casos</h1>
                        <p className="text-xs sm:text-sm text-muted-foreground">
                            {isAdminDemo
                                ? "Vista de demostración — todos los casos asignados del equipo"
                                : "Historial de todos tus casos asignados"
                            }
                        </p>
                    </div>
                </div>
            </div>

            {/* Cases Table */}
            <Tabs value={filter} onValueChange={setFilter}>
                <TabsList className="w-full sm:w-auto overflow-x-auto">
                    <TabsTrigger value="all">
                        Todos
                        <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold">
                            {cases.length}
                        </span>
                    </TabsTrigger>
                    <TabsTrigger value="active">
                        Activos
                        <span className="ml-2 rounded-full bg-blue-500/20 text-blue-600 px-2 py-0.5 text-xs font-semibold">
                            {activeCases.length}
                        </span>
                    </TabsTrigger>
                    <TabsTrigger value="completed">
                        Finalizados
                        <span className="ml-2 rounded-full bg-green-500/20 text-green-600 px-2 py-0.5 text-xs font-semibold">
                            {completedCases.length}
                        </span>
                    </TabsTrigger>
                </TabsList>

                <TabsContent value={filter} className="mt-4">
                    {filteredCases.length === 0 ? (
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center py-14">
                                <Briefcase className="h-12 w-12 text-muted-foreground/40 mb-4" />
                                <p className="text-muted-foreground font-medium">No hay casos para mostrar</p>
                                <p className="text-xs text-muted-foreground/60 mt-1">
                                    Los casos aparecerán aquí cuando sean asignados
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <TooltipProvider delayDuration={300}>
                            <Card className="overflow-hidden">
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="bg-muted/40 hover:bg-muted/40">
                                                <TableHead className="w-24 font-semibold pl-4">Caso</TableHead>
                                                <TableHead className="font-semibold">Cliente</TableHead>
                                                <TableHead className="hidden lg:table-cell font-semibold">Materia</TableHead>
                                                <TableHead className="hidden xl:table-cell font-semibold max-w-[260px]">Descripción</TableHead>
                                                <TableHead className="hidden sm:table-cell font-semibold">Fecha</TableHead>
                                                <TableHead className="font-semibold">Estado</TableHead>
                                                <TableHead className="font-semibold">Prioridad</TableHead>
                                                <TableHead className="text-right font-semibold w-24 pr-4">Acción</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredCases.map((caseItem) => {
                                                const isNew = caseItem.status === "asignado" && !caseItem.receivedAt;
                                                const isFinalized = caseItem.status === "finalizado";
                                                const hasScheduledCall = !!caseItem.scheduledCallAt;

                                                return (
                                                    <TableRow
                                                        key={caseItem.id}
                                                        className={`group transition-colors ${
                                                            isNew
                                                                ? "bg-blue-50/60 hover:bg-blue-50 dark:bg-blue-950/15 dark:hover:bg-blue-950/25"
                                                                : isFinalized
                                                                    ? "opacity-70 hover:opacity-100"
                                                                    : ""
                                                        }`}
                                                    >
                                                        {/* ID + indicadores */}
                                                        <TableCell className="pl-4">
                                                            <div className="flex items-center gap-1.5">
                                                                {isNew && (
                                                                    <span className="flex h-2 w-2 shrink-0 relative">
                                                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                                                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
                                                                    </span>
                                                                )}
                                                                {caseItem.needsHelp && (
                                                                    <Tooltip>
                                                                        <TooltipTrigger asChild>
                                                                            <AlertTriangle className="h-3.5 w-3.5 text-orange-500 shrink-0" />
                                                                        </TooltipTrigger>
                                                                        <TooltipContent>Requiere ayuda del Master</TooltipContent>
                                                                    </Tooltip>
                                                                )}
                                                                <span className="font-mono text-xs text-muted-foreground">
                                                                    {caseItem.id}
                                                                </span>
                                                            </div>
                                                        </TableCell>

                                                        {/* Cliente */}
                                                        <TableCell>
                                                            <div className="min-w-[140px]">
                                                                <p className="font-medium text-sm leading-tight">
                                                                    {caseItem.clientName}
                                                                </p>
                                                                <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-[200px]">
                                                                    {caseItem.clientEmail}
                                                                </p>
                                                            </div>
                                                        </TableCell>

                                                        {/* Materia */}
                                                        <TableCell className="hidden lg:table-cell">
                                                            <SubjectBadge subject={caseItem.subject} className="text-[11px]" />
                                                        </TableCell>

                                                        {/* Descripción */}
                                                        <TableCell className="hidden xl:table-cell max-w-[260px]">
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <p className="truncate text-sm text-muted-foreground cursor-default">
                                                                        {caseItem.description}
                                                                    </p>
                                                                </TooltipTrigger>
                                                                <TooltipContent side="bottom" className="max-w-xs">
                                                                    {caseItem.description}
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        </TableCell>

                                                        {/* Fecha */}
                                                        <TableCell className="hidden sm:table-cell">
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <div className="space-y-0.5 cursor-default">
                                                                        <p className="text-sm whitespace-nowrap">
                                                                            {format(caseItem.createdAt, "dd MMM yyyy", { locale: es })}
                                                                        </p>
                                                                        {hasScheduledCall && !isFinalized && (
                                                                            <div className="flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400">
                                                                                <Phone className="h-3 w-3" />
                                                                                {format(caseItem.scheduledCallAt!, "dd/MM HH:mm")}
                                                                            </div>
                                                                        )}
                                                                        {isFinalized && caseItem.closedAt && (
                                                                            <div className="flex items-center gap-1 text-[11px] text-green-600 dark:text-green-400">
                                                                                <CheckCircle2 className="h-3 w-3" />
                                                                                Cerrado
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </TooltipTrigger>
                                                                <TooltipContent>
                                                                    <p>Creado: {format(caseItem.createdAt, "PPPp", { locale: es })}</p>
                                                                    {hasScheduledCall && (
                                                                        <p>Llamada: {format(caseItem.scheduledCallAt!, "PPPp", { locale: es })}</p>
                                                                    )}
                                                                    {caseItem.closedAt && (
                                                                        <p>Cerrado: {format(caseItem.closedAt, "PPPp", { locale: es })}</p>
                                                                    )}
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        </TableCell>

                                                        {/* Estado */}
                                                        <TableCell>
                                                            <StatusBadge status={caseItem.status} className="text-[11px]" />
                                                        </TableCell>

                                                        {/* Prioridad */}
                                                        <TableCell>
                                                            <PriorityBadge priority={caseItem.priority} className="text-[11px]" />
                                                        </TableCell>

                                                        {/* Acción */}
                                                        <TableCell className="text-right pr-4">
                                                            {isNew ? (
                                                                <Button
                                                                    size="sm"
                                                                    asChild
                                                                    className="h-7 text-xs gap-1 bg-blue-600 hover:bg-blue-700 shadow-sm"
                                                                >
                                                                    <Link href={`/lawyer/case/${caseItem.id}`}>
                                                                        Recibir
                                                                        <ArrowRight className="h-3 w-3" />
                                                                    </Link>
                                                                </Button>
                                                            ) : (
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            asChild
                                                                            className="h-8 w-8 p-0 opacity-60 group-hover:opacity-100 transition-opacity"
                                                                        >
                                                                            <Link href={`/lawyer/case/${caseItem.id}`}>
                                                                                <Eye className="h-4 w-4" />
                                                                            </Link>
                                                                        </Button>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent>
                                                                        {isFinalized ? "Ver detalle" : "Gestionar caso"}
                                                                    </TooltipContent>
                                                                </Tooltip>
                                                            )}
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                        </TableBody>
                                    </Table>
                                </div>

                                {/* Footer con resumen */}
                                <div className="border-t bg-muted/20 px-4 py-2.5 flex items-center justify-between">
                                    <p className="text-xs text-muted-foreground">
                                        Mostrando {filteredCases.length} de {cases.length} casos
                                    </p>
                                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                        <span className="flex items-center gap-1">
                                            <span className="h-2 w-2 rounded-full bg-blue-500" />
                                            Nuevo
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <AlertTriangle className="h-3 w-3 text-orange-500" />
                                            Ayuda
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Phone className="h-3 w-3 text-amber-500" />
                                            Llamada
                                        </span>
                                    </div>
                                </div>
                            </Card>
                        </TooltipProvider>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}
