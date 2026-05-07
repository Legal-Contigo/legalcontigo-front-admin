"use client";

import { Mail, Phone, Calendar, IdCard, MapPin, User, Clock } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import type { ApiClientDetail } from "@/shared/lib/api/types";
import { formatBsCurrency } from "@/shared/lib/currency";
import type { ClientDetailMockBundle, ClientInvoiceSummary } from "@/features/admin/clients/types/client-detail";
import { getFullName, getGenderLabel, getDocTypeLabel } from "./client-directory-helpers";

interface ClientProfileOverviewTabProps {
  client: ApiClientDetail;
  mockData: ClientDetailMockBundle;
  invoiceSummary: ClientInvoiceSummary | null;
  invoiceUnavailable: boolean;
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("es-VE", { year: "numeric", month: "long", day: "numeric" });
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 py-2.5 group">
      <div className="mt-0.5 text-muted-foreground group-hover:text-petroleo dark:group-hover:text-primary transition-colors shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground truncate">{value}</p>
      </div>
    </div>
  );
}

export function ClientProfileOverviewTab({ client, mockData, invoiceSummary, invoiceUnavailable }: ClientProfileOverviewTabProps) {
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.7fr)]">
      {/* Left: Client file */}
      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Ficha del cliente</CardTitle>
        </CardHeader>
        <CardContent className="space-y-0 divide-y divide-border/40">
          <InfoRow icon={<User className="h-4 w-4" />} label="Nombre completo" value={getFullName(client)} />
          <InfoRow icon={<IdCard className="h-4 w-4" />} label="Documento" value={`${getDocTypeLabel(client.type)} · ${client.identification}`} />
          <InfoRow icon={<User className="h-4 w-4" />} label="Género" value={getGenderLabel(client.gender)} />
          <InfoRow icon={<Mail className="h-4 w-4" />} label="Correo" value={client.email} />
          <InfoRow icon={<Phone className="h-4 w-4" />} label="Teléfono" value={`${mockData.code} ${mockData.phone}`} />
          <InfoRow icon={<Calendar className="h-4 w-4" />} label="Fecha de nacimiento" value={formatDate(client.year_of_birth)} />
          <InfoRow icon={<Calendar className="h-4 w-4" />} label="Registrado" value={formatDate(client.created_at)} />
          <InfoRow icon={<Clock className="h-4 w-4" />} label="Último acceso" value={formatDate(client.last_login)} />
          <InfoRow icon={<MapPin className="h-4 w-4" />} label="Dirección" value={mockData.address} />
        </CardContent>
      </Card>

      {/* Right: Billing + Context */}
      <div className="space-y-5">
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Resumen de facturas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {invoiceUnavailable ? (
              <p className="text-sm text-muted-foreground">No se pudieron cargar las facturas del cliente en este momento.</p>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">Última factura</span>
                  <span className="font-semibold text-foreground">{invoiceSummary?.latestInvoice?.number ?? `#${invoiceSummary?.latestInvoice?.id ?? "—"}`}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">Monto total</span>
                  <span className="font-semibold text-foreground">
                    {formatBsCurrency(invoiceSummary?.totalBilled ?? 0, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">Última emisión</span>
                  <span className="text-right text-xs font-medium text-foreground">
                    {formatDate(invoiceSummary?.latestInvoice?.date ?? null)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">Pendientes</span>
                  <span className="font-semibold text-foreground">{invoiceSummary?.pendingInvoices ?? 0}</span>
                </div>
                <Badge className="capitalize bg-petroleo/10 text-petroleo border-petroleo/20 dark:bg-primary/15 dark:text-primary dark:border-primary/20">
                  {invoiceSummary?.latestInvoice?.status ?? "sin facturas"}
                </Badge>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Contexto operativo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-muted-foreground">Abogado referencial</span>
              <span className="text-sm font-medium text-foreground">{mockData.assignedLawyer}</span>
            </div>
            <div className="rounded-lg bg-muted/40 p-3 text-sm text-muted-foreground">
              {mockData.notes}
            </div>
          </CardContent>
        </Card>

        {/* Mini activity feed */}
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Actividad reciente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative space-y-0 pl-5">
              <div className="absolute left-1.75 top-1 bottom-1 w-px bg-border" />
              {mockData.cases.slice(0, 3).map((c) => (
                <div key={c.id} className="relative pb-4 last:pb-0">
                  <div className="absolute -left-5 top-1.5 h-2 w-2 rounded-full bg-petroleo ring-2 ring-card dark:bg-primary" />
                  <p className="text-xs font-semibold text-foreground">{c.id}</p>
                  <p className="text-[11px] text-muted-foreground line-clamp-1">{c.summary}</p>
                </div>
              ))}
              {mockData.payments.slice(0, 2).map((p) => (
                <div key={p.id} className="relative pb-4 last:pb-0">
                  <div className="absolute -left-5 top-1.5 h-2 w-2 rounded-full bg-success ring-2 ring-card" />
                  <p className="text-xs font-semibold text-foreground">{p.concept}</p>
                  <p className="text-[11px] text-muted-foreground">{formatBsCurrency(p.amount, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
