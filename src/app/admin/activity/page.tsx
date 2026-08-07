import { ActivityFeed } from "@/features/activity";
import { Activity, Clock } from "lucide-react";

export const metadata = {
    title: "Bitácora de Actividades | LegalContigo",
    description: "Registro rápido de actividades y línea de tiempo diaria.",
};

export default function AdminActivityPage() {
    return (
        <div className="space-y-6 p-4 sm:p-6 max-w-6xl mx-auto">
            {/* Header de la sección */}
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-b border-border/50 pb-4">
                <div>
                    <div className="flex items-center gap-2">
                        <Activity className="size-5 text-petroleo" />
                        <h1 className="text-xl sm:text-2xl font-bold text-petroleo tracking-tight">
                            Bitácora de Actividades
                        </h1>
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                        Registrá con un solo clic lo que realizaste durante la jornada y mantené al equipo al tanto.
                    </p>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-lg border border-border/40 shrink-0 self-start sm:self-auto">
                    <Clock className="size-3.5 text-petroleo" />
                    <span>Última actualización: Hoy</span>
                </div>
            </div>

            {/* Módulo Feed de Actividades */}
            <ActivityFeed />
        </div>
    );
}
