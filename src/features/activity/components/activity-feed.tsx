"use client";

import { useState, useMemo } from "react";
import { ActivityItem as ActivityItemType, ActivityCategory } from "../types";
import { ActivityInput } from "./activity-input";
import { ActivityItem } from "./activity-item";
import { Input } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { useActivities, useCreateActivity, useUpdateActivity, useDeleteActivity } from "@/shared/hooks/use-activities";
import { useSession } from "next-auth/react";
import type { ApiActivity } from "@/shared/lib/api/types";
import { Search, Filter, History, CheckCircle2, Sparkles, User, Globe, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function ActivityFeed() {
    const { data: session } = useSession();
    const currentUserName = session?.user?.name || "Tú";

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<ActivityCategory | "all">("all");
    const [feedScope, setFeedScope] = useState<"all" | "mine">("all");

    // Backend React Query Integration (Funcional directo contra /api/v1/activities)
    const { data: serverActivities, isLoading, isError } = useActivities({ search: searchQuery });
    const createMutation = useCreateActivity();
    const updateMutation = useUpdateActivity();
    const deleteMutation = useDeleteActivity();

    // Transformación directa de la API real de Laravel
    const activitiesToDisplay = useMemo<ActivityItemType[]>(() => {
        if (!serverActivities) return [];

        return serverActivities.map((item: ApiActivity) => {
            const authorName =
                typeof item.created_by === "object" && item.created_by
                    ? item.created_by.name
                    : typeof item.created_by === "string" && item.created_by
                    ? item.created_by
                    : "Abogado";

            return {
                id: String(item.id),
                description: item.actividad,
                category: "general" as ActivityCategory,
                createdAt: item.created_at || new Date().toISOString(),
                author: {
                    name: authorName,
                    role: "Asociado / Master",
                },
            };
        });
    }, [serverActivities]);

    // CRUD Handlers vinculados 100% al Backend
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const handleCreateActivity = async (description: string, _category: ActivityCategory) => {
        try {
            await createMutation.mutateAsync({ actividad: description });
            toast.success("Actividad registrada en el backend");
        } catch {
            toast.error("No se pudo guardar la actividad en el servidor");
        }
    };

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const handleUpdateActivity = async (id: string, newDescription: string, _newCategory: ActivityCategory) => {
        try {
            await updateMutation.mutateAsync({ id, data: { actividad: newDescription } });
            toast.success("Actividad actualizada");
        } catch {
            toast.error("Error al actualizar la actividad");
        }
    };

    const handleDeleteActivity = async (id: string) => {
        try {
            await deleteMutation.mutateAsync(id);
            toast.success("Actividad eliminada");
        } catch {
            toast.error("Error al eliminar la actividad");
        }
    };

    // Filtrado local solo para lo que el backend aún no filtra (categoría visual y scope "Mis Actividades")
    const filteredActivities = useMemo(() => {
        return activitiesToDisplay.filter((act) => {
            const matchesCategory = selectedCategory === "all" || act.category === selectedCategory;
            const matchesScope =
                feedScope === "all" ||
                act.author.name.toLowerCase().includes(currentUserName.toLowerCase());
            return matchesCategory && matchesScope;
        });
    }, [activitiesToDisplay, selectedCategory, feedScope, currentUserName]);

    return (
        <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full">
            {/* Input Principal (Create 100% Backend) */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                    <Sparkles className="size-4 text-petroleo" />
                    <h2 className="text-sm font-semibold text-foreground">¿Qué hiciste hoy?</h2>
                </div>
                <ActivityInput onSubmit={handleCreateActivity} isSubmitting={createMutation.isPending} />
            </div>

            {/* Header con Búsqueda Backend y Filtros Visuales */}
            <Card className="border-border/60 shadow-sm">
                <CardHeader className="py-3 px-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <History className="size-4 text-muted-foreground" />
                        <CardTitle className="text-sm font-semibold">Feed de Actividades</CardTitle>
                        <Badge variant="secondary" className="text-xs font-mono">
                            {filteredActivities.length}
                        </Badge>
                    </div>

                    {/* Selector de Vista: General vs Mis Actividades */}
                    <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                        <Tabs value={feedScope} onValueChange={(val) => setFeedScope(val as "all" | "mine")}>
                            <TabsList className="h-8 p-0.5 bg-muted">
                                <TabsTrigger value="all" className="text-xs h-7 px-2.5">
                                    <Globe className="mr-1 size-3" />
                                    General
                                </TabsTrigger>
                                <TabsTrigger value="mine" className="text-xs h-7 px-2.5">
                                    <User className="mr-1 size-3" />
                                    Mis Actividades
                                </TabsTrigger>
                            </TabsList>
                        </Tabs>

                        {/* Buscador directo en Backend API (?search=...) */}
                        <div className="relative w-44 sm:w-56">
                            <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
                            <Input
                                placeholder="Buscar en el backend..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="h-8 pl-8 text-xs bg-background"
                            />
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="py-2 px-4 border-t border-border/40 flex items-center gap-2 overflow-x-auto">
                    <Filter className="size-3.5 text-muted-foreground shrink-0" />
                    <span className="text-xs text-muted-foreground shrink-0">Categoría (Filtro UI):</span>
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

            {/* Timeline Feed (Renders real Backend Data) */}
            <div className="relative pt-2 pl-2">
                {isLoading ? (
                    <div className="py-12 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
                        <Loader2 className="size-4 animate-spin text-petroleo" />
                        <span>Cargando actividades del servidor...</span>
                    </div>
                ) : filteredActivities.length > 0 ? (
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
                        <h3 className="mt-2 text-xs font-semibold text-foreground">No se encontraron actividades</h3>
                        <p className="text-xs text-muted-foreground mt-1">
                            {isError
                                ? "Ocurrió un error al conectar con el backend."
                                : "Usá la caja de arriba para registrar una nueva actividad."}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
