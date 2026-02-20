"use client";

import * as React from "react";
import { Badge } from "@/shared/components/ui/badge";
import { Priority, CaseStatus, CaseSubject } from "@/shared/lib/types";
import { cn } from "@/shared/lib/utils";

interface PriorityBadgeProps {
    priority: Priority;
    className?: string;
}

const priorityConfig: Record<Priority, { label: string; className: string }> = {
    baja: {
        label: "Baja",
        className: "bg-green-500/20 text-green-600 hover:bg-green-500/30 border-green-500/30",
    },
    media: {
        label: "Media",
        className: "bg-yellow-500/20 text-yellow-600 hover:bg-yellow-500/30 border-yellow-500/30",
    },
    alta: {
        label: "Alta",
        className: "bg-red-500/20 text-red-600 hover:bg-red-500/30 border-red-500/30",
    },
};

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
    const config = priorityConfig[priority];
    return (
        <Badge variant="outline" className={cn(config.className, className)}>
            {config.label}
        </Badge>
    );
}

interface StatusBadgeProps {
    status: CaseStatus;
    className?: string;
}

const statusConfig: Record<CaseStatus, { label: string; className: string }> = {
    por_asignar: {
        label: "Por Asignar",
        className: "bg-gray-500/20 text-gray-600 hover:bg-gray-500/30 border-gray-500/30",
    },
    asignado: {
        label: "Asignado",
        className: "bg-blue-500/20 text-blue-600 hover:bg-blue-500/30 border-blue-500/30",
    },
    recibido: {
        label: "Recibido",
        className: "bg-indigo-500/20 text-indigo-600 hover:bg-indigo-500/30 border-indigo-500/30",
    },
    en_llamada: {
        label: "En Llamada",
        className: "bg-purple-500/20 text-purple-600 hover:bg-purple-500/30 border-purple-500/30",
    },
    finalizado: {
        label: "Finalizado",
        className: "bg-emerald-600/20 text-emerald-700 hover:bg-emerald-600/30 border-emerald-600/30",
    },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
    const config = statusConfig[status];
    return (
        <Badge variant="outline" className={cn(config.className, className)}>
            {config.label}
        </Badge>
    );
}

interface SubjectBadgeProps {
    subject: CaseSubject | null;
    className?: string;
}

const subjectConfig: Record<CaseSubject, { label: string; className: string }> = {
    civil: {
        label: "Civil",
        className: "bg-sky-500/20 text-sky-700 hover:bg-sky-500/30 border-sky-500/30",
    },
    laboral: {
        label: "Laboral",
        className: "bg-amber-500/20 text-amber-700 hover:bg-amber-500/30 border-amber-500/30",
    },
    mercantil: {
        label: "Mercantil",
        className: "bg-teal-500/20 text-teal-700 hover:bg-teal-500/30 border-teal-500/30",
    },
    penal: {
        label: "Penal",
        className: "bg-rose-500/20 text-rose-700 hover:bg-rose-500/30 border-rose-500/30",
    },
    familiar: {
        label: "Familiar",
        className: "bg-pink-500/20 text-pink-700 hover:bg-pink-500/30 border-pink-500/30",
    },
    otro: {
        label: "Otro",
        className: "bg-gray-500/20 text-gray-600 hover:bg-gray-500/30 border-gray-500/30",
    },
};

export function SubjectBadge({ subject, className }: SubjectBadgeProps) {
    if (!subject) {
        return (
            <Badge variant="outline" className={cn("bg-gray-500/10 text-gray-400 border-dashed border-gray-300", className)}>
                Sin clasificar
            </Badge>
        );
    }
    const config = subjectConfig[subject];
    return (
        <Badge variant="outline" className={cn(config.className, className)}>
            {config.label}
        </Badge>
    );
}
