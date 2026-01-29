"use client";

import * as React from "react";
import { Badge } from "@/shared/components/ui/badge";
import { Priority, CaseStatus } from "@/shared/lib/types";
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
    sin_asignar: {
        label: "Sin Asignar",
        className: "bg-gray-500/20 text-gray-600 hover:bg-gray-500/30 border-gray-500/30",
    },
    asignado: {
        label: "Asignado",
        className: "bg-blue-500/20 text-blue-600 hover:bg-blue-500/30 border-blue-500/30",
    },
    agendando: {
        label: "Agendando Llamada",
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
