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
        className: "bg-success/15 text-success hover:bg-success/25 border-success/25",
    },
    media: {
        label: "Media",
        className: "bg-warning/15 text-warning hover:bg-warning/25 border-warning/25",
    },
    alta: {
        label: "Alta",
        className: "bg-destructive/15 text-destructive hover:bg-destructive/25 border-destructive/25",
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
        label: "Sin Asignar",
        className: "bg-muted-foreground/15 text-muted-foreground hover:bg-muted-foreground/25 border-muted-foreground/25",
    },
    asignado: {
        label: "Asignado",
        className: "bg-info/15 text-info hover:bg-info/25 border-info/25",
    },
    recibido: {
        label: "Recibido",
        className: "bg-petroleo/15 text-petroleo hover:bg-petroleo/25 border-petroleo/25",
    },
    en_llamada: {
        label: "En Llamada",
        className: "bg-warning/15 text-warning hover:bg-warning/25 border-warning/25",
    },
    finalizado: {
        label: "Finalizado",
        className: "bg-success/15 text-success hover:bg-success/25 border-success/25",
    },
    cancelado: {
        label: "Cancelado",
        className: "bg-destructive/15 text-destructive hover:bg-destructive/25 border-destructive/25",
    },
    rechazado: {
        label: "Rechazado",
        className: "bg-destructive/15 text-destructive hover:bg-destructive/25 border-destructive/25",
    },
    transferido: {
        label: "Transferido",
        className: "bg-info/15 text-info hover:bg-info/25 border-info/25",
    },
    enviar_presupuesto: {
        label: "Enviar Presupuesto",
        className: "bg-warning/15 text-warning hover:bg-warning/25 border-warning/25",
    },
    en_espera_aprobacion: {
        label: "En Espera",
        className: "bg-gold-dark/15 text-gold-dark hover:bg-gold-dark/25 border-gold-dark/25",
    },
    en_ejecucion: {
        label: "En Ejecución",
        className: "bg-petroleo/15 text-petroleo hover:bg-petroleo/25 border-petroleo/25",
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
