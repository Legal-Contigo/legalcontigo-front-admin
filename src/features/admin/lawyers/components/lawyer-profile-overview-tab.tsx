"use client";

import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import type { ApiLawyerDetail } from "@/shared/lib/api/types";
import { formatBsCurrency } from "@/shared/lib/currency";
import type { LawyerEstimateSummary } from "@/features/admin/lawyers/types/lawyer-detail";
import { Calendar, Clock, IdCard, Mail, MapPin, Scale, User } from "lucide-react";
import { getDocTypeLabel, getFullName, getGenderLabel } from "./lawyer-detail-helpers";

interface LawyerProfileOverviewTabProps {
  lawyer: ApiLawyerDetail;
  estimateSummary: LawyerEstimateSummary | null;
  estimatesUnavailable: boolean;
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("es-VE", { year: "numeric", month: "long", day: "numeric" });
}

function formatTime(value: string | null | undefined) {
  if (!value) return "—";
  return value.slice(0, 5);
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="group flex items-start gap-3 py-2.5">
      <div className="mt-0.5 shrink-0 text-muted-foreground transition-colors group-hover:text-petroleo dark:group-hover:text-primary">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
}

export function LawyerProfileOverviewTab({ lawyer, estimateSummary, estimatesUnavailable }: LawyerProfileOverviewTabProps) {
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.8fr)]">
      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Ficha profesional</CardTitle>
        </CardHeader>
        <CardContent className="space-y-0 divide-y divide-border/40">
          <InfoRow icon={<User className="h-4 w-4" />} label="Nombre completo" value={getFullName(lawyer)} />
          <InfoRow icon={<IdCard className="h-4 w-4" />} label="Documento" value={`${getDocTypeLabel(lawyer.type)} · ${lawyer.identification}`} />
          <InfoRow icon={<User className="h-4 w-4" />} label="Género" value={getGenderLabel(lawyer.gender)} />
          <InfoRow icon={<Mail className="h-4 w-4" />} label="Correo" value={lawyer.email} />
          <InfoRow icon={<Scale className="h-4 w-4" />} label="INPRE" value={lawyer.code_inpre || "—"} />
          <InfoRow icon={<Calendar className="h-4 w-4" />} label="Fecha de nacimiento" value={formatDate(lawyer.year_of_birth)} />
          <InfoRow icon={<Calendar className="h-4 w-4" />} label="Registrado" value={formatDate(lawyer.created_at)} />
          <InfoRow icon={<Clock className="h-4 w-4" />} label="Último acceso" value={formatDate(lawyer.last_login)} />
          <InfoRow icon={<MapPin className="h-4 w-4" />} label="Dirección" value={lawyer.address ?? "Sin dirección registrada"} />
        </CardContent>
      </Card>

      <div className="space-y-5">
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Materias asignadas</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {lawyer.subjects.length > 0 ? (
              lawyer.subjects.map((subject) => (
                <Badge key={subject.id} variant="secondary">{subject.name}</Badge>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">Sin materias asignadas.</p>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Disponibilidad</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {lawyer.availabilities.length > 0 ? (
              lawyer.availabilities.map((availability) => (
                <div key={availability.id} className="flex items-center justify-between gap-3 rounded-lg border border-border/50 bg-muted/20 px-3 py-2">
                  <span className="text-sm font-medium text-foreground">{availability.day}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatTime(availability.since)} a {formatTime(availability.until)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">Sin disponibilidad registrada.</p>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Resumen de presupuestos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {estimatesUnavailable ? (
              <p className="text-sm text-muted-foreground">No se pudieron cargar los presupuestos del abogado.</p>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">Total</span>
                  <span className="font-semibold text-foreground">{estimateSummary?.totalEstimates ?? 0}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">Aceptados</span>
                  <span className="font-semibold text-foreground">{estimateSummary?.acceptedEstimates ?? 0}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">Pendientes</span>
                  <span className="font-semibold text-foreground">{estimateSummary?.pendingEstimates ?? 0}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">Monto acumulado</span>
                  <span className="font-semibold text-foreground">
                    {formatBsCurrency(estimateSummary?.totalAmount ?? 0, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">Último código</span>
                  <span className="text-right text-xs font-medium text-foreground">{estimateSummary?.latestEstimate?.code ?? "—"}</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}