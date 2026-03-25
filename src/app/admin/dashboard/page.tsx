"use client";

import dynamic from "next/dynamic";
import { StatsCards } from "@/features/admin/dashboard/components";
import { useCases } from "@/shared/hooks/use-cases";

const ChartsSection = dynamic(
    () => import("@/features/admin/dashboard/components/charts-section").then((mod) => mod.ChartsSection),
    { ssr: false }
);

export default function AdminDashboard() {
    const { cases } = useCases();

    return (
        <div className="flex flex-1 flex-col gap-4">
            <div className="@container/main flex flex-1 flex-col gap-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">Dashboard</h1>
                        <p className="text-muted-foreground text-xs sm:text-sm">
                            Bienvenido al panel de administración de LegalContigo
                        </p>
                    </div>
                </div>

                {/* Stats */}
                <StatsCards cases={cases} />

                {/* Charts */}
                <ChartsSection />
            </div>
        </div>
    );
}
