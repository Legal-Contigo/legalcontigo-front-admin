"use client";

import Link from "next/link";
import { Eye, ExternalLink, Search } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table";
import { PriorityBadge, StatusBadge, SubjectBadge } from "@/features/shared/components";
import {
    mapApiPriorityToUi,
    mapApiStatusToUi,
    mapApiSubjectToUi,
} from "@/features/admin/cases/lib/case-api-mappers";
import type { ApiSubCaseListItem } from "@/shared/lib/api/types";

interface SubCasesTableProps {
    subCases: ApiSubCaseListItem[];
    isLoading?: boolean;
    searchValue: string;
    onSearchChange: (value: string) => void;
}

function getClientFullName(subCase: ApiSubCaseListItem) {
    return [
        subCase.client?.name,
        subCase.client?.second_name,
        subCase.client?.last_name,
        subCase.client?.second_last_name,
    ]
        .filter(Boolean)
        .join(" ");
}

export function SubCasesTable({
    subCases,
    isLoading = false,
    searchValue,
    onSearchChange,
}: SubCasesTableProps) {
    return (
        <div className="space-y-4">
            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    value={searchValue}
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder="Buscar por codigo del subcaso..."
                    className="pl-9"
                />
            </div>

            <div className="rounded-lg border bg-card overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-28">Codigo</TableHead>
                            <TableHead className="hidden md:table-cell">Principal</TableHead>
                            <TableHead>Cliente</TableHead>
                            <TableHead className="hidden lg:table-cell">Materia</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead>Prioridad</TableHead>
                            <TableHead className="hidden xl:table-cell">Abogado</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                                    Cargando sub-casos...
                                </TableCell>
                            </TableRow>
                        ) : subCases.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                                    No hay sub-casos para mostrar con este filtro.
                                </TableCell>
                            </TableRow>
                        ) : (
                            subCases.map((subCase) => {
                                const clientName = getClientFullName(subCase);
                                const mappedStatus = mapApiStatusToUi(subCase.status);
                                const mappedPriority = mapApiPriorityToUi(subCase.priority);
                                const mappedSubject = mapApiSubjectToUi(subCase.subject);

                                return (
                                    <TableRow key={subCase.id}>
                                        <TableCell className="font-mono text-xs">
                                            {subCase.code ?? `SUB-${subCase.id}`}
                                        </TableCell>
                                        <TableCell className="hidden md:table-cell">
                                            {subCase.parent ? (
                                                <Button asChild variant="outline" size="sm" className="h-8">
                                                    <Link href={`/admin/cases/${subCase.parent.id}`}>
                                                        {subCase.parent.code ?? `CASE-${subCase.parent.id}`}
                                                        <ExternalLink className="ml-1 h-3.5 w-3.5" />
                                                    </Link>
                                                </Button>
                                            ) : (
                                                <span className="text-sm text-muted-foreground">Sin principal</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="min-w-0">
                                                <p className="font-medium text-foreground truncate">{clientName || "Cliente sin nombre"}</p>
                                                <p className="text-xs text-muted-foreground truncate max-w-56">
                                                    {subCase.description ?? "Sin descripción"}
                                                </p>
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden lg:table-cell">
                                            {mappedSubject ? (
                                                <SubjectBadge subject={mappedSubject} />
                                            ) : (
                                                <Badge variant="outline">{subCase.subject ?? "Sin clasificar"}</Badge>
                                            )}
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
                                        <TableCell className="hidden xl:table-cell">
                                            {subCase.lawyer
                                                ? `${subCase.lawyer.name ?? ""} ${subCase.lawyer.last_name ?? ""}`.trim()
                                                : "Sin asignar"}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm" asChild>
                                                <Link href={`/admin/cases/sub-cases/${subCase.id}`}>
                                                    <Eye className="h-4 w-4" />
                                                </Link>
                                            </Button>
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