"use client";

import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import type { ApiClientDetail } from "@/shared/lib/api/types";
import type { ClientDetailMockBundle } from "@/features/admin/clients/types/client-detail";
import { getDocTypeLabel, getFullName, getGenderLabel } from "./client-directory-helpers";

interface ClientDetailOverviewProps {
  client: ApiClientDetail;
  mockData: ClientDetailMockBundle;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("es-VE", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("es-VE", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border/40 py-3 last:border-b-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-right text-foreground">{value}</span>
    </div>
  );
}

export function ClientDetailOverview({ client, mockData }: ClientDetailOverviewProps) {
  const fullName = getFullName(client);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Casos registrados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-petroleo">{mockData.cases.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pagos historicos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-petroleo">{mockData.payments.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Invertido</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-petroleo">{formatCurrency(mockData.totalInvested)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Suscripcion actual</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="outline" className="capitalize">
              {mockData.currentSubscription?.status ?? "sin suscripcion"}
            </Badge>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Ficha del cliente</CardTitle>
          </CardHeader>
          <CardContent>
            <InfoRow label="Nombre completo" value={fullName} />
            <InfoRow label="Documento" value={`${getDocTypeLabel(client.type)} · ${client.identification}`} />
            <InfoRow label="Genero" value={getGenderLabel(client.gender)} />
            <InfoRow label="Correo" value={client.email} />
            <InfoRow label="Telefono" value={`${mockData.code} ${mockData.phone}`} />
            <InfoRow label="Fecha de nacimiento" value={formatDate(client.year_of_birth)} />
            <InfoRow label="Registrado" value={formatDate(client.created_at)} />
            <InfoRow label="Ultimo acceso" value={formatDate(client.last_login)} />
            <InfoRow label="Direccion" value={mockData.address} />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Suscripcion vigente</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted-foreground">Plan</span>
                <span className="font-semibold text-foreground">{mockData.currentSubscription?.planName ?? "Pendiente de asignar"}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted-foreground">Monto</span>
                <span className="font-semibold text-foreground">
                  {mockData.currentSubscription ? formatCurrency(mockData.currentSubscription.amount) : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted-foreground">Vigencia</span>
                <span className="text-right text-sm font-medium text-foreground">
                  {mockData.currentSubscription
                    ? `${formatDate(mockData.currentSubscription.startDate)} al ${formatDate(mockData.currentSubscription.endDate)}`
                    : "Sin fechas disponibles"}
                </span>
              </div>
              <Badge className="capitalize bg-petroleo/10 text-petroleo border-petroleo/20">
                {mockData.currentSubscription?.status ?? "sin suscripcion"}
              </Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Contexto operativo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <InfoRow label="Abogado referencial" value={mockData.assignedLawyer} />
              <div className="rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">
                {mockData.notes}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}