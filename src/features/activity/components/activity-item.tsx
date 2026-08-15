"use client";

import { useState } from "react";
import { ActivityItem as ActivityItemType, ActivityCategory } from "../types";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Textarea } from "@/shared/components/ui/textarea";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import {
    PhoneCall,
    Users,
    FileText,
    Search,
    Sparkles,
    Package,
    MoreVertical,
    Pencil,
    Trash2,
    Check,
    X,
} from "lucide-react";

interface ActivityItemProps {
    activity: ActivityItemType;
    onUpdate: (id: string, newDescription: string, newCategory: ActivityCategory) => void;
    onDelete: (id: string) => void;
}

const CATEGORY_CONFIG: Record<
    ActivityCategory,
    { label: string; icon: typeof PhoneCall; badgeClass: string; nodeClass: string }
> = {
    documento: {
        label: "Documento",
        icon: FileText,
        badgeClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800",
        nodeClass: "bg-blue-500 text-white ring-4 ring-blue-500/15",
    },
    documentos: {
        label: "Documentos",
        icon: FileText,
        badgeClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800",
        nodeClass: "bg-blue-500 text-white ring-4 ring-blue-500/15",
    },
    entregas: {
        label: "Entregas",
        icon: Package,
        badgeClass: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800",
        nodeClass: "bg-indigo-500 text-white ring-4 ring-indigo-500/15",
    },
    llamada: {
        label: "Llamada",
        icon: PhoneCall,
        badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
        nodeClass: "bg-emerald-500 text-white ring-4 ring-emerald-500/15",
    },
    reunion: {
        label: "Reunión",
        icon: Users,
        badgeClass: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-800",
        nodeClass: "bg-purple-500 text-white ring-4 ring-purple-500/15",
    },
    investigacion: {
        label: "Investigación",
        icon: Search,
        badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800",
        nodeClass: "bg-amber-500 text-white ring-4 ring-amber-500/15",
    },
    general: {
        label: "General",
        icon: Sparkles,
        badgeClass: "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800",
        nodeClass: "bg-slate-500 text-white ring-4 ring-slate-500/15",
    },
};

function formatRelativeTime(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return "Hace un momento";
    if (diffMins < 60) return `Hace ${diffMins} min`;
    if (diffHours < 24) return `Hace ${diffHours} hr${diffHours > 1 ? "s" : ""}`;
    if (diffDays === 1) return "Ayer";
    if (diffDays < 7) return `Hace ${diffDays} días`;
    return date.toLocaleDateString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function ActivityItem({ activity, onUpdate, onDelete }: ActivityItemProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [editDescription, setEditDescription] = useState(activity.description);
    const [editCategory, setEditCategory] = useState<ActivityCategory>(activity.category);

    const config = CATEGORY_CONFIG[activity.category] || CATEGORY_CONFIG.general;
    const CategoryIcon = config.icon;

    const handleSaveEdit = () => {
        const trimmed = editDescription.trim();
        if (!trimmed) return;
        onUpdate(activity.id, trimmed, editCategory);
        setIsEditing(false);
    };

    const handleCancelEdit = () => {
        setEditDescription(activity.description);
        setEditCategory(activity.category);
        setIsEditing(false);
    };

    const initials = activity.author.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("");

    return (
        <div className="group relative flex gap-2.5 sm:gap-4 pb-6 last:pb-0">
            {/* Timeline Vertical Line */}
            <div className="absolute left-3.5 sm:left-4 top-8 -bottom-2 w-0.5 bg-border/60 group-last:hidden" />

            {/* Timeline Icon Node */}
            <div className={`relative z-10 flex size-7 sm:size-8 shrink-0 items-center justify-center rounded-full ${config.nodeClass}`}>
                <CategoryIcon className="size-3.5 sm:size-4" />
            </div>

            {/* Main Content Card */}
            <div className="flex-1 min-w-0 rounded-xl border border-border/60 bg-card p-3 sm:p-4 shadow-sm transition-all hover:border-border">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
                        <Avatar className="size-7 border border-border/40 shrink-0">
                            <AvatarImage src={activity.author.avatarUrl} alt={activity.author.name} />
                            <AvatarFallback className="bg-petroleo/10 text-[11px] font-semibold text-petroleo">
                                {initials}
                            </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs font-semibold text-foreground truncate max-w-[120px] sm:max-w-none">
                                    {activity.author.name}
                                </span>
                                <Badge variant="outline" className={`text-[10px] px-1.5 py-0 font-medium shrink-0 ${config.badgeClass}`}>
                                    {config.label}
                                </Badge>
                            </div>
                            <p className="text-[11px] text-muted-foreground truncate">
                                {activity.author.role} • {formatRelativeTime(activity.createdAt)}
                            </p>
                        </div>
                    </div>

                    {!isEditing && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="size-7 text-muted-foreground hover:text-foreground shrink-0">
                                    <MoreVertical className="size-4" />
                                    <span className="sr-only">Opciones de actividad</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-36">
                                <DropdownMenuItem onClick={() => setIsEditing(true)}>
                                    <Pencil className="mr-2 size-3.5" />
                                    Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => onDelete(activity.id)} className="text-destructive focus:text-destructive">
                                    <Trash2 className="mr-2 size-3.5" />
                                    Eliminar
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>

                {/* Body / Editing Mode */}
                {isEditing ? (
                    <div className="mt-3 flex flex-col gap-3">
                        <Textarea
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            className="text-xs resize-none"
                            rows={3}
                        />
                        <div className="flex items-center justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={handleCancelEdit} className="h-7 text-xs">
                                <X className="mr-1 size-3" />
                                Cancelar
                            </Button>
                            <Button size="sm" onClick={handleSaveEdit} className="h-7 text-xs bg-petroleo text-white hover:bg-petroleo/90">
                                <Check className="mr-1 size-3" />
                                Guardar
                            </Button>
                        </div>
                    </div>
                ) : (
                    <p className="mt-2.5 text-xs text-foreground/90 leading-relaxed whitespace-pre-wrap">
                        {activity.description}
                    </p>
                )}
            </div>
        </div>
    );
}
