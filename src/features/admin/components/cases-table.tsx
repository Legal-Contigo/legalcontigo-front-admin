"use client";

import * as React from "react";
import Link from "next/link";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/shared/components/ui/select";
import { Button } from "@/shared/components/ui/button";
import { PriorityBadge, StatusBadge } from "@/features/shared/components";
import { Eye, AlertTriangle } from "lucide-react";
import type { Case, User, Priority } from "@/shared/lib/types";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface CasesTableProps {
    cases: Case[];
    lawyers: User[];
    onAssignLawyer: (caseId: string, lawyerId: string) => void;
    onChangePriority: (caseId: string, priority: Priority) => void;
}

export function CasesTable({
    cases,
    lawyers,
    onAssignLawyer,
    onChangePriority,
}: CasesTableProps) {
    return (
        <div className="rounded-lg border bg-card">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[100px]">ID</TableHead>
                        <TableHead>Cliente</TableHead>
                        <TableHead>Descripción</TableHead>
                        <TableHead>Fecha</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead>Prioridad</TableHead>
                        <TableHead>Abogado</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {cases.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                                No hay casos para mostrar
                            </TableCell>
                        </TableRow>
                    ) : (
                        cases.map((caseItem) => {
                            const assignedLawyer = lawyers.find((l) => l.id === caseItem.assigneeId);
                            return (
                                <TableRow key={caseItem.id} className={caseItem.needsHelp ? "bg-red-50 dark:bg-red-950/20" : ""}>
                                    <TableCell className="font-mono text-sm">
                                        <div className="flex items-center gap-2">
                                            {caseItem.needsHelp && (
                                                <AlertTriangle className="h-4 w-4 text-red-500" />
                                            )}
                                            {caseItem.id}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div>
                                            <p className="font-medium">{caseItem.clientName}</p>
                                            <p className="text-sm text-muted-foreground">{caseItem.clientEmail}</p>
                                        </div>
                                    </TableCell>
                                    <TableCell className="max-w-[200px]">
                                        <p className="truncate text-sm">{caseItem.description}</p>
                                    </TableCell>
                                    <TableCell className="text-sm">
                                        {format(caseItem.createdAt, "dd MMM yyyy", { locale: es })}
                                    </TableCell>
                                    <TableCell>
                                        <StatusBadge status={caseItem.status} />
                                    </TableCell>
                                    <TableCell>
                                        <Select
                                            value={caseItem.priority}
                                            onValueChange={(value: Priority) => onChangePriority(caseItem.id, value)}
                                        >
                                            <SelectTrigger className="w-[110px] h-8">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="baja">
                                                    <span className="flex items-center gap-2">
                                                        <span className="h-2 w-2 rounded-full bg-green-500" />
                                                        Baja
                                                    </span>
                                                </SelectItem>
                                                <SelectItem value="media">
                                                    <span className="flex items-center gap-2">
                                                        <span className="h-2 w-2 rounded-full bg-yellow-500" />
                                                        Media
                                                    </span>
                                                </SelectItem>
                                                <SelectItem value="alta">
                                                    <span className="flex items-center gap-2">
                                                        <span className="h-2 w-2 rounded-full bg-red-500" />
                                                        Alta
                                                    </span>
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                    <TableCell>
                                        <Select
                                            value={caseItem.assigneeId || "unassigned"}
                                            onValueChange={(value) => onAssignLawyer(caseItem.id, value === "unassigned" ? "" : value)}
                                        >
                                            <SelectTrigger className="w-[160px] h-8">
                                                <SelectValue placeholder="Sin asignar" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="unassigned">Sin asignar</SelectItem>
                                                {lawyers.map((lawyer) => (
                                                    <SelectItem key={lawyer.id} value={lawyer.id}>
                                                        {lawyer.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm" asChild>
                                            <Link href={`/admin/case/${caseItem.id}`}>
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
    );
}
