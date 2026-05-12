"use client";

import Link from "next/link";
import { ArrowLeft, Briefcase, CalendarClock, FileText, Scale } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import type { ApiLawyerDetail } from "@/shared/lib/api/types";
import type { LawyerEstimateSummary } from "@/features/admin/lawyers/types/lawyer-detail";
import { getAvatarColor, getFullName, getInitials, isLawyerActive } from "./lawyer-detail-helpers";

interface LawyerProfileBannerProps {
  lawyer: ApiLawyerDetail;
  casesCount: number;
  estimateSummary: LawyerEstimateSummary | null;
}

export function LawyerProfileBanner({ lawyer, casesCount, estimateSummary }: LawyerProfileBannerProps) {
  const fullName = getFullName(lawyer);
  const initials = getInitials(lawyer);
  const color = getAvatarColor(fullName);
  const active = isLawyerActive(lawyer.is_active);

  return (
    <div className="space-y-0">
      <Button asChild variant="ghost" size="sm" className="mb-2 w-fit -ml-2 text-muted-foreground hover:text-foreground">
        <Link href="/admin/persons/lawyers">
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Volver a abogados
        </Link>
      </Button>

      <div className="relative">
        <div className="overflow-hidden rounded-2xl">
          <div className="h-36 sm:h-44 bg-linear-to-br from-petroleo via-petroleo/90 to-[#2C5E6E] dark:from-card dark:via-card dark:to-card/80">
            <div className="absolute inset-0">
              <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-gold/10" />
              <div className="absolute left-1/3 -bottom-8 h-32 w-32 rounded-full bg-gold/5" />
              <div className="absolute right-1/4 top-4 h-20 w-20 rounded-full bg-white/5" />
            </div>
          </div>
        </div>

        <div className="absolute -bottom-12 left-6 z-10 sm:left-8">
          <div
            className="flex h-24 w-24 items-center justify-center rounded-full text-3xl font-bold shadow-xl ring-4 ring-background"
            style={{ backgroundColor: color.bg, color: color.text }}
          >
            {initials}
          </div>
        </div>
      </div>

      <div className="px-2 pb-4 pt-14 sm:px-4 sm:pt-14">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{fullName}</h1>
            <p className="text-sm text-muted-foreground">{lawyer.email}</p>
          </div>
          <Badge variant={active ? "default" : "outline"} className="w-fit capitalize">
            {active ? "activo" : "inactivo"}
          </Badge>
        </div>

        <div className="mt-4 flex flex-wrap gap-4">
          <StatPill icon={<Briefcase className="h-3.5 w-3.5" />} label="Casos" value={String(casesCount)} />
          <StatPill icon={<FileText className="h-3.5 w-3.5" />} label="Presupuestos" value={String(estimateSummary?.totalEstimates ?? 0)} />
          <StatPill icon={<Scale className="h-3.5 w-3.5" />} label="Materias" value={String(lawyer.subjects.length)} />
          <StatPill icon={<CalendarClock className="h-3.5 w-3.5" />} label="Disponibilidad" value={String(lawyer.availabilities.length)} />
        </div>
      </div>
    </div>
  );
}

function StatPill({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-border/60 bg-card px-3 py-1.5 shadow-sm">
      <span className="text-muted-foreground">{icon}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-semibold text-foreground">{value}</span>
    </div>
  );
}