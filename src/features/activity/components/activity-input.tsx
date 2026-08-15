"use client";

import { useState, KeyboardEvent } from "react";
import { Button } from "@/shared/components/ui/button";
import { Textarea } from "@/shared/components/ui/textarea";
import { Badge } from "@/shared/components/ui/badge";
import { ActivityCategory } from "../types";
import { Send, PhoneCall, Users, FileText, Sparkles, Package } from "lucide-react";

interface ActivityInputProps {
    onSubmit: (description: string, category: ActivityCategory) => void;
    isSubmitting?: boolean;
}

const CATEGORIES: { label: string; value: ActivityCategory; icon: typeof PhoneCall }[] = [
    { label: "General", value: "general", icon: Sparkles },
    { label: "Llamada", value: "llamada", icon: PhoneCall },
    { label: "Reunión", value: "reunion", icon: Users },
    { label: "Documentos", value: "documentos", icon: FileText },
    { label: "Entregas", value: "entregas", icon: Package },
];

export function ActivityInput({ onSubmit, isSubmitting = false }: ActivityInputProps) {
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState<ActivityCategory>("general");

    const handleSubmit = () => {
        const trimmed = description.trim();
        if (!trimmed) return;
        onSubmit(trimmed, category);
        setDescription("");
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            handleSubmit();
        }
    };

    return (
        <div className="rounded-xl border border-border/60 bg-card p-4 shadow-sm transition-all focus-within:border-petroleo/40 focus-within:ring-2 focus-within:ring-petroleo/10">
            <div className="flex flex-col gap-3">
                <Textarea
                    placeholder="¿Qué gestión o avance realizaste hoy en tus casos? (ej: Revisión de contrato #402, reunión con cliente...)"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={2}
                    className="resize-none border-none bg-transparent p-0 text-sm shadow-none focus-visible:ring-0 placeholder:text-muted-foreground/70"
                />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-border/40 pt-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="w-full sm:w-auto mr-1 text-xs font-medium text-muted-foreground">Categoría:</span>
                        {CATEGORIES.map((cat) => {
                            const Icon = cat.icon;
                            const isSelected = category === cat.value;
                            return (
                                <Badge
                                    key={cat.value}
                                    variant={isSelected ? "default" : "outline"}
                                    onClick={() => setCategory(cat.value)}
                                    className={`cursor-pointer transition-colors text-xs py-1 px-2.5 ${
                                        isSelected
                                            ? "bg-petroleo hover:bg-petroleo/90 text-white"
                                            : "bg-background hover:bg-muted text-muted-foreground"
                                    }`}
                                >
                                    <Icon className="mr-1 size-3" />
                                    {cat.label}
                                </Badge>
                            );
                        })}
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
                        <span className="hidden text-[11px] text-muted-foreground sm:inline">
                            <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground border">
                                Ctrl + Enter
                            </kbd>
                        </span>
                        <Button
                            size="sm"
                            onClick={handleSubmit}
                            disabled={!description.trim() || isSubmitting}
                            className="w-full sm:w-auto bg-petroleo text-white hover:bg-petroleo/90 shadow-sm"
                        >
                            <Send className="mr-1.5 size-3.5" />
                            Registrar
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
