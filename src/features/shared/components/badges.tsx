"use client";

import * as React from "react";
import { Badge } from "@/shared/components/ui/badge";
import { Priority, CaseStatus, CaseSubject } from "@/shared/lib/types";
import { cn } from "@/shared/lib/utils";

interface PriorityBadgeProps {
    priority: Priority | string | null | undefined;
    className?: string;
}

const semanticBadgeBase = "border shadow-sm";

const priorityConfig: Record<Priority, { label: string; className: string }> = {
    baja: {
        label: "Baja",
        className: "bg-emerald-100/95 text-emerald-950 border-emerald-300/80 dark:bg-emerald-500/20 dark:text-emerald-100 dark:border-emerald-400/35",
    },
    media: {
        label: "Media",
        className: "bg-amber-100/95 text-amber-950 border-amber-300/80 dark:bg-amber-400/20 dark:text-amber-100 dark:border-amber-300/35",
    },
    alta: {
        label: "Alta",
        className: "bg-rose-100/95 text-rose-950 border-rose-300/80 dark:bg-rose-500/20 dark:text-rose-100 dark:border-rose-400/35",
    },
};

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
    const config = priority ? priorityConfig[priority as Priority] : undefined;
    return (
        <Badge
            variant="outline"
            className={cn(
                semanticBadgeBase,
                config?.className ?? "bg-slate-100/95 text-slate-800 border-slate-300/80 dark:bg-slate-300/12 dark:text-slate-100 dark:border-slate-200/20",
                className,
            )}
        >
            {config?.label ?? "Sin prioridad"}
        </Badge>
    );
}

interface StatusBadgeProps {
    status: CaseStatus | string | null | undefined;
    className?: string;
}

const statusConfig: Record<CaseStatus, { label: string; className: string }> = {
    por_asignar: {
        label: "Sin Asignar",
        className: "bg-slate-100/95 text-slate-800 border-slate-300/80 dark:bg-slate-300/12 dark:text-slate-100 dark:border-slate-200/20",
    },
    asignado: {
        label: "Asignado",
        className: "bg-cyan-100/95 text-cyan-950 border-cyan-300/80 dark:bg-cyan-400/18 dark:text-cyan-100 dark:border-cyan-300/30",
    },
    recibido: {
        label: "Recibido",
        className: "bg-teal-100/95 text-teal-950 border-teal-300/80 dark:bg-teal-400/18 dark:text-teal-100 dark:border-teal-300/30",
    },
    en_llamada: {
        label: "En Llamada",
        className: "bg-amber-100/95 text-amber-950 border-amber-300/80 dark:bg-amber-400/20 dark:text-amber-100 dark:border-amber-300/35",
    },
    finalizado: {
        label: "Finalizado",
        className: "bg-emerald-100/95 text-emerald-950 border-emerald-300/80 dark:bg-emerald-500/20 dark:text-emerald-100 dark:border-emerald-400/35",
    },
    cancelado: {
        label: "Cancelado",
        className: "bg-rose-100/95 text-rose-950 border-rose-300/80 dark:bg-rose-500/20 dark:text-rose-100 dark:border-rose-400/35",
    },
    rechazado: {
        label: "Rechazado",
        className: "bg-rose-100/95 text-rose-950 border-rose-300/80 dark:bg-rose-500/20 dark:text-rose-100 dark:border-rose-400/35",
    },
    transferido: {
        label: "Transferido",
        className: "bg-sky-100/95 text-sky-950 border-sky-300/80 dark:bg-sky-400/18 dark:text-sky-100 dark:border-sky-300/30",
    },
    enviar_presupuesto: {
        label: "Enviar Presupuesto",
        className: "bg-yellow-100/95 text-yellow-950 border-yellow-300/80 dark:bg-yellow-400/20 dark:text-yellow-100 dark:border-yellow-300/35",
    },
    en_espera_aprobacion: {
        label: "En Espera",
        className: "bg-orange-100/95 text-orange-950 border-orange-300/80 dark:bg-orange-400/20 dark:text-orange-100 dark:border-orange-300/35",
    },
    en_ejecucion: {
        label: "En Ejecución",
        className: "bg-indigo-100/95 text-indigo-950 border-indigo-300/80 dark:bg-indigo-400/18 dark:text-indigo-100 dark:border-indigo-300/30",
    },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
    const config = status ? statusConfig[status as CaseStatus] : undefined;
    return (
        <Badge
            variant="outline"
            className={cn(
                semanticBadgeBase,
                config?.className ?? "bg-slate-100/95 text-slate-800 border-slate-300/80 dark:bg-slate-300/12 dark:text-slate-100 dark:border-slate-200/20",
                className,
            )}
        >
            {config?.label ?? "Sin estado"}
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
        className: "bg-sky-100/95 text-sky-950 border-sky-300/80 dark:bg-sky-400/18 dark:text-sky-100 dark:border-sky-300/30",
    },
    laboral: {
        label: "Laboral",
        className: "bg-amber-100/95 text-amber-950 border-amber-300/80 dark:bg-amber-400/20 dark:text-amber-100 dark:border-amber-300/35",
    },
    mercantil: {
        label: "Mercantil",
        className: "bg-teal-100/95 text-teal-950 border-teal-300/80 dark:bg-teal-400/18 dark:text-teal-100 dark:border-teal-300/30",
    },
    penal: {
        label: "Penal",
        className: "bg-rose-100/95 text-rose-950 border-rose-300/80 dark:bg-rose-500/20 dark:text-rose-100 dark:border-rose-400/35",
    },
    familiar: {
        label: "Familiar",
        className: "bg-pink-100/95 text-pink-950 border-pink-300/80 dark:bg-pink-400/18 dark:text-pink-100 dark:border-pink-300/30",
    },
    otro: {
        label: "Otro",
        className: "bg-slate-100/95 text-slate-800 border-slate-300/80 dark:bg-slate-300/12 dark:text-slate-100 dark:border-slate-200/20",
    },
};

export function SubjectBadge({ subject, className }: SubjectBadgeProps) {
    const config = subject ? subjectConfig[subject] : undefined;

    if (!config) {
        return (
            <Badge
                variant="outline"
                className={cn(
                    semanticBadgeBase,
                    "bg-card/95 text-card-foreground border-dashed border-border/80 dark:bg-card/90 dark:text-card-foreground dark:border-border",
                    className,
                )}
            >
                Sin clasificar
            </Badge>
        );
    }

    return (
        <Badge variant="outline" className={cn(semanticBadgeBase, config.className, className)}>
            {config.label}
        </Badge>
    );
}
