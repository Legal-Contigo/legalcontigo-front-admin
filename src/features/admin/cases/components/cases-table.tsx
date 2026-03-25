"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, Eye, FolderTree, Phone, Search } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/shared/components/ui/popover";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table";
import { PriorityBadge, StatusBadge, SubjectBadge } from "@/features/shared/components";
import type { ApiCaseListItem, ApiCaseListSubCase } from "@/shared/lib/api/types";
import type { CaseStatus, CaseSubject, Priority } from "@/shared/lib/types";

interface CasesTableProps {
    cases: ApiCaseListItem[];
    isLoading?: boolean;
    searchValue: string;
    onSearchChange: (value: string) => void;
}

export const CASE_STATUS_FILTERS = [
    { value: "all", label: "Todos", backendStatus: undefined },
    { value: "pending", label: "Pendientes", backendStatus: 1 },
    { value: "assigned", label: "Asignados", backendStatus: 2 },
    { value: "received", label: "Recibidos", backendStatus: 3 },
    { value: "in-call", label: "En llamada", backendStatus: 4 },
    { value: "completed", label: "Finalizados", backendStatus: 5 },
] as const;

export type CasesFilterValue = (typeof CASE_STATUS_FILTERS)[number]["value"];

function getClientFullName(caseItem: ApiCaseListItem) {
    return [
        caseItem.client?.name,
        caseItem.client?.second_name,
        caseItem.client?.last_name,
        caseItem.client?.second_last_name,
    ]
        .filter(Boolean)
        .join(" ");
}

function mapPriority(priority: string | null): Priority | null {
    if (priority === "low") return "baja";
    if (priority === "medium") return "media";
    if (priority === "high") return "alta";
    return null;
}

function mapStatus(status: string | null): CaseStatus | null {
    const normalized = status?.toLowerCase();

    switch (normalized) {
        case "pendiente":
            return "por_asignar";
        case "asignado":
            return "asignado";
        case "recibido":
            return "recibido";
        case "en llamada":
            return "en_llamada";
        case "finalizado":
            return "finalizado";
        default:
            return null;
    }
}

function mapSubject(subject: string | null): CaseSubject | null {
    const normalized = subject?.toLowerCase();

    if (
        normalized === "civil" ||
        normalized === "laboral" ||
        normalized === "mercantil" ||
        normalized === "penal" ||
        normalized === "familiar" ||
        normalized === "otro"
    ) {
        return normalized;
    }

    return null;
}

function SubCasesPopover({ subCases }: { subCases: ApiCaseListSubCase[] }) {
    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 gap-2">
                    <FolderTree className="h-4 w-4" />
                    {subCases.length}
                    <ChevronDown className="h-4 w-4" />
                </Button>
            </PopoverTrigger>
            <PopoverContent align="start" side="bottom" className="w-[min(92vw,720px)] p-0">
                <div className="rounded-xl border border-border/50 bg-background shadow-xl">
                    <div className="border-b border-border/50 px-4 py-3">
                        <p className="text-sm font-semibold text-foreground">Subcasos derivados</p>
                        <p className="text-xs text-muted-foreground">
                            El detalle se abre en panel flotante para que la tabla no empuje la paginación ni el resto del layout.
                        </p>
                    </div>
                    <div className="max-h-80 overflow-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Codigo</TableHead>
                                    <TableHead>Estado</TableHead>
                                    <TableHead>Prioridad</TableHead>
                                    <TableHead className="text-right">Detalle</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {subCases.map((subCase) => {
                                    const mappedStatus = mapStatus(subCase.status);
                                    const mappedPriority = mapPriority(subCase.priority);

                                    return (
                                        <TableRow key={subCase.id}>
                                            <TableCell className="font-mono text-xs">
                                                {subCase.code ?? `SUB-${subCase.id}`}
                                            </TableCell>
                                            <TableCell>
                                                {mappedStatus ? (
                                                    <StatusBadge status={mappedStatus} />
                                                ) : (
                                                    <Badge variant="outline">{subCase.status ?? "Sin estado"}</Badge>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {mappedPriority ? (
                                                    <PriorityBadge priority={mappedPriority} />
                                                ) : (
                                                    <Badge variant="outline">{subCase.priority ?? "Sin prioridad"}</Badge>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="sm" asChild>
                                                    <Link href={`/admin/case/${subCase.id}`}>
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}

export function CasesTable({
    cases,
    isLoading = false,
    searchValue,
    onSearchChange,
}: CasesTableProps) {
    return (
        <div className="space-y-4">
            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    value={searchValue}
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder="Buscar por codigo o subcaso..."
                    className="pl-9"
                />
            </div>

            <div className="rounded-lg border bg-card overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[92px]">Codigo</TableHead>
                            <TableHead>Cliente</TableHead>
                            <TableHead className="hidden md:table-cell">Materia</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead>Prioridad</TableHead>
                            <TableHead className="hidden lg:table-cell">Abogado</TableHead>
                            <TableHead className="hidden xl:table-cell">Tiempo</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                                    Cargando casos...
                                </TableCell>
                            </TableRow>
                        ) : cases.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                                    No hay casos para mostrar con este filtro.
                                </TableCell>
                            </TableRow>
                        ) : (
                            cases.map((caseItem) => {
                                const clientName = getClientFullName(caseItem);
                                const mappedStatus = mapStatus(caseItem.status);
                                const mappedPriority = mapPriority(caseItem.priority);
                                const mappedSubject = mapSubject(caseItem.subject);
                                const subCases = caseItem.sub_cases ?? [];

                                return (
                                    <TableRow key={caseItem.id}>
                                        <TableCell className="font-mono text-xs">
                                            {caseItem.code ?? `CASE-${caseItem.id}`}
                                        </TableCell>
                                        <TableCell>
                                            <div className="min-w-0">
                                                <p className="font-medium text-foreground truncate">{clientName || "Cliente sin nombre"}</p>
                                                <p className="text-xs text-muted-foreground truncate max-w-56">
                                                    {caseItem.description ?? "Sin descripción"}
                                                </p>
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden md:table-cell">
                                            {mappedSubject ? (
                                                <SubjectBadge subject={mappedSubject} />
                                            ) : (
                                                <Badge variant="outline">{caseItem.subject ?? "Sin clasificar"}</Badge>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {mappedStatus ? (
                                                <StatusBadge status={mappedStatus} />
                                            ) : (
                                                <Badge variant="outline">{caseItem.status ?? "Sin estado"}</Badge>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {mappedPriority ? (
                                                <PriorityBadge priority={mappedPriority} />
                                            ) : (
                                                <Badge variant="outline">{caseItem.priority ?? "Sin prioridad"}</Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="hidden lg:table-cell">
                                            {caseItem.lawyer
                                                ? `${caseItem.lawyer.name ?? ""} ${caseItem.lawyer.last_name ?? ""}`.trim()
                                                : "Sin asignar"}
                                        </TableCell>
                                        <TableCell className="hidden xl:table-cell">
                                            <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                                                <Phone className="h-3.5 w-3.5" />
                                                {caseItem.time_call ?? 0} min
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                {subCases.length > 0 && <SubCasesPopover subCases={subCases} />}
                                                <Button variant="ghost" size="sm" asChild>
                                                    <Link href={`/admin/case/${caseItem.id}`}>
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
