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
import { PriorityBadge, StatusBadge, SubjectBadge } from "@/features/shared/components";
import { Eye, AlertTriangle, Shield, Loader2 } from "lucide-react";
import type { Case, Priority, CaseSubject } from "@/shared/lib/types";
import type { LawyerOption } from "@/shared/hooks/use-api-lawyer-options";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface CasesTableProps {
    cases: Case[];
    lawyers: LawyerOption[];
    lawyersLoading?: boolean;
    onAssignLawyer: (caseId: string, lawyerId: string) => void;
    onChangePriority: (caseId: string, priority: Priority) => void;
    onChangeSubject?: (caseId: string, subject: CaseSubject) => void;
}

const subjectOptions: { value: CaseSubject; label: string }[] = [
    { value: "civil", label: "Civil" },
    { value: "laboral", label: "Laboral" },
    { value: "mercantil", label: "Mercantil" },
    { value: "penal", label: "Penal" },
    { value: "familiar", label: "Familiar" },
    { value: "otro", label: "Otro" },
];

export function CasesTable({
    cases,
    lawyers,
    lawyersLoading,
    onAssignLawyer,
    onChangePriority,
    onChangeSubject,
}: CasesTableProps) {
    // Separar abogados en guardia y no disponibles
    const onDutyLawyers = lawyers.filter((l) => l.isOnDuty);
    const offDutyLawyers = lawyers.filter((l) => !l.isOnDuty);

    return (
        <div className="rounded-lg border bg-card overflow-x-auto -mx-3 sm:mx-0">
            <Table className="min-w-[640px]">
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[80px] sm:w-[100px]">ID</TableHead>
                        <TableHead>Cliente</TableHead>
                        <TableHead className="hidden md:table-cell">Materia</TableHead>
                        <TableHead className="hidden sm:table-cell">Fecha</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead>Prioridad</TableHead>
                        <TableHead className="hidden lg:table-cell">Abogado Asignado</TableHead>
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
                                <TableRow
                                    key={caseItem.id}
                                    className={
                                        caseItem.needsHelp
                                            ? "bg-red-50 dark:bg-red-950/20 border-l-2 border-l-red-500"
                                            : caseItem.status === "por_asignar"
                                                ? "bg-amber-50/50 dark:bg-amber-950/10"
                                                : ""
                                    }
                                >
                                    <TableCell className="font-mono text-sm">
                                        <div className="flex items-center gap-2">
                                            {caseItem.needsHelp && (
                                                <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" />
                                            )}
                                            {caseItem.id}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div>
                                            <p className="font-medium">{caseItem.clientName}</p>
                                            <p className="text-xs text-muted-foreground truncate max-w-[140px] sm:max-w-[180px]">{caseItem.description}</p>
                                        </div>
                                    </TableCell>
                                    <TableCell className="hidden md:table-cell">
                                        {onChangeSubject ? (
                                            <Select
                                                value={caseItem.subject || ""}
                                                onValueChange={(value: CaseSubject) => onChangeSubject(caseItem.id, value)}
                                            >
                                                <SelectTrigger className="w-[120px] h-8">
                                                    <SelectValue placeholder="Clasificar" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {subjectOptions.map((opt) => (
                                                        <SelectItem key={opt.value} value={opt.value}>
                                                            {opt.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        ) : (
                                            <SubjectBadge subject={caseItem.subject} />
                                        )}
                                    </TableCell>
                                    <TableCell className="hidden sm:table-cell text-sm whitespace-nowrap">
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
                                            <SelectTrigger className="w-[90px] sm:w-[110px] h-8">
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
                                    <TableCell className="hidden lg:table-cell">
                                        {lawyersLoading ? (
                                            <div className="flex items-center gap-2 text-muted-foreground text-sm">
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                Cargando...
                                            </div>
                                        ) : (
                                        <Select
                                            value={caseItem.assigneeId || "unassigned"}
                                            onValueChange={(value) => onAssignLawyer(caseItem.id, value === "unassigned" ? "" : value)}
                                        >
                                            <SelectTrigger className="w-[150px] sm:w-[170px] h-8">
                                                <SelectValue placeholder="Sin asignar" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="unassigned">Sin asignar</SelectItem>
                                                {onDutyLawyers.length > 0 && (
                                                    <>
                                                        <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground flex items-center gap-1">
                                                            <Shield className="h-3 w-3" />
                                                            En Guardia
                                                        </div>
                                                        {onDutyLawyers.map((lawyer) => (
                                                            <SelectItem key={lawyer.id} value={lawyer.id}>
                                                                <span className="flex items-center gap-2">
                                                                    <span className="h-2 w-2 rounded-full bg-green-500" />
                                                                    {lawyer.name}
                                                                </span>
                                                            </SelectItem>
                                                        ))}
                                                    </>
                                                )}
                                                {offDutyLawyers.length > 0 && (
                                                    <>
                                                        <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                                                            Sin guardia
                                                        </div>
                                                        {offDutyLawyers.map((lawyer) => (
                                                            <SelectItem key={lawyer.id} value={lawyer.id}>
                                                                <span className="flex items-center gap-2">
                                                                    <span className="h-2 w-2 rounded-full bg-gray-400" />
                                                                    {lawyer.name}
                                                                </span>
                                                            </SelectItem>
                                                        ))}
                                                    </>
                                                )}
                                            </SelectContent>
                                        </Select>
                                        )}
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
