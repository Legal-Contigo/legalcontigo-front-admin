"use client";

import { useState, useMemo } from "react";
import { ActivityItem as ActivityItemType, ActivityCategory } from "../types";
import { MOCK_ACTIVITIES } from "../lib/mock-data";
import { ActivityInput } from "./activity-input";
import { ActivityItem } from "./activity-item";
import { Input } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Search, Filter, History, CheckCircle2, Sparkles } from "lucide-react";

export function ActivityFeed() {
    const [activities, setActivities] = useState<ActivityItemType[]>(MOCK_ACTIVITIES);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<ActivityCategory | "all">("all");

    // CRUD Handlers
    const handleCreateActivity = (description: string, category: ActivityCategory) => {
        const newEntry: ActivityItemType = {
            id: `act-${Date.now()}`,
            description,
            category,
            createdAt: new Date().toISOString(),
            author: {
                name: "Lic. Abogado (Tú)",
                role: "Abogado Activo",
            },
        };
        setActivities((prev) => [newEntry, ...prev]);
    };

    const handleUpdateActivity = (id: string, newDescription: string, newCategory: ActivityCategory) => {
        setActivities((prev) =>
            prev.map((act) => (act.id === id ? { ...act, description: newDescription, category: newCategory } : act))
        );
    };

    const handleDeleteActivity = (id: string) => {
        setActivities((prev) => prev.filter((act) => act.id !== id));
    };

    // Filter Logic
    const filteredActivities = useMemo(() => {
        return activities.filter((act) => {
            const matchesSearch =
                act.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                act.author.name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesCategory = selectedCategory === "all" || act.category === selectedCategory;
            return matchesSearch && matchesCategory;
        });
    }, [activities, searchQuery, selectedCategory]);

    return (
        <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full">
            {/* Input Principal (CRUD Create) */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                    <Sparkles className="size-4 text-petroleo" />
                    <h2 className="text-sm font-semibold text-foreground">¿Qué hiciste hoy?</h2>
                </div>
                <ActivityInput onSubmit={handleCreateActivity} />
            </div>

            {/* Header / Filtros */}
            <Card className="border-border/60 shadow-sm">
                <CardHeader className="py-3 px-4 flex flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <History className="size-4 text-muted-foreground" />
                        <CardTitle className="text-sm font-semibold">Feed de Actividad Diario</CardTitle>
                        <Badge variant="secondary" className="text-xs font-mono">
                            {filteredActivities.length}
                        </Badge>
                    </div>

                    {/* Search bar */}
                    <div className="relative w-full max-w-xs">
                        <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
                        <Input
                            placeholder="Buscar en la línea de tiempo..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="h-8 pl-8 text-xs bg-background"
                        />
                    </div>
                </CardHeader>

                <CardContent className="py-2 px-4 border-t border-border/40 flex items-center gap-2 overflow-x-auto">
                    <Filter className="size-3.5 text-muted-foreground shrink-0" />
                    <span className="text-xs text-muted-foreground shrink-0">Filtrar:</span>
                    <div className="flex items-center gap-1.5">
                        <Badge
                            variant={selectedCategory === "all" ? "default" : "outline"}
                            onClick={() => setSelectedCategory("all")}
                            className="cursor-pointer text-xs"
                        >
                            Todos
                        </Badge>
                        <Badge
                            variant={selectedCategory === "documento" ? "default" : "outline"}
                            onClick={() => setSelectedCategory("documento")}
                            className="cursor-pointer text-xs"
                        >
                            Documentos
                        </Badge>
                        <Badge
                            variant={selectedCategory === "llamada" ? "default" : "outline"}
                            onClick={() => setSelectedCategory("llamada")}
                            className="cursor-pointer text-xs"
                        >
                            Llamadas
                        </Badge>
                        <Badge
                            variant={selectedCategory === "reunion" ? "default" : "outline"}
                            onClick={() => setSelectedCategory("reunion")}
                            className="cursor-pointer text-xs"
                        >
                            Reuniones
                        </Badge>
                        <Badge
                            variant={selectedCategory === "investigacion" ? "default" : "outline"}
                            onClick={() => setSelectedCategory("investigacion")}
                            className="cursor-pointer text-xs"
                        >
                            Investigaciones
                        </Badge>
                    </div>
                </CardContent>
            </Card>

            {/* Timeline Feed Container */}
            <div className="relative pt-2 pl-2">
                {filteredActivities.length > 0 ? (
                    filteredActivities.map((activity) => (
                        <ActivityItem
                            key={activity.id}
                            activity={activity}
                            onUpdate={handleUpdateActivity}
                            onDelete={handleDeleteActivity}
                        />
                    ))
                ) : (
                    <div className="rounded-xl border border-dashed border-border/70 p-8 text-center bg-card/50">
                        <CheckCircle2 className="mx-auto size-8 text-muted-foreground/60" />
                        <h3 className="mt-2 text-xs font-semibold text-foreground">No hay registros de actividad</h3>
                        <p className="text-xs text-muted-foreground mt-1">
                            Usá el input de arriba para redactar tu primer avance del día.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
