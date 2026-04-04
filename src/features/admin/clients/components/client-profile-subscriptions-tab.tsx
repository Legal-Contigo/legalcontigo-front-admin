"use client";

import { Badge } from "@/shared/components/ui/badge";
import type { ClientSubscriptionSnapshotMock } from "@/features/admin/clients/types/client-detail";

interface ClientProfileSubscriptionsTabProps {
  subscriptions: ClientSubscriptionSnapshotMock[];
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("es-VE", { year: "numeric", month: "short", day: "numeric" });
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("es-VE", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
}

const STATUS_COLORS: Record<string, string> = {
  activa: "border-l-success",
  vencida: "border-l-warning",
  cancelada: "border-l-destructive",
  pendiente: "border-l-muted-foreground",
};

export function ClientProfileSubscriptionsTab({ subscriptions }: ClientProfileSubscriptionsTabProps) {
  if (subscriptions.length === 0) {
    return <p className="text-sm text-muted-foreground py-8 text-center">Sin historial de suscripciones.</p>;
  }

  return (
    <div className="relative space-y-0 pl-6">
      {/* Timeline line */}
      <div className="absolute left-2.25 top-2 bottom-2 w-px bg-border" />

      {subscriptions.map((item, index) => (
        <div key={item.id} className="relative pb-5 last:pb-0">
          {/* Dot */}
          <div className={`absolute -left-6 top-4 h-2.5 w-2.5 rounded-full ring-2 ring-card ${
            item.status === "activa" ? "bg-success" :
            item.status === "vencida" ? "bg-warning" :
            item.status === "cancelada" ? "bg-destructive" : "bg-muted-foreground"
          }`} />

          <div className={`rounded-xl border border-border/50 bg-card p-4 shadow-sm border-l-4 ${STATUS_COLORS[item.status] ?? "border-l-border"} hover:shadow-md transition-shadow`}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-foreground">{item.planName}</p>
                  {index === 0 && <Badge className="bg-petroleo/10 text-petroleo border-petroleo/20 dark:bg-primary/15 dark:text-primary dark:border-primary/20 text-[10px]">Actual</Badge>}
                </div>
                <p className="text-xs text-muted-foreground capitalize">{item.changeType ?? "sin cambio"} · {item.billingCycle}</p>
                <p className="text-xs text-muted-foreground">Factura {item.invoiceId ?? "sin factura"}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="capitalize">{item.status}</Badge>
                <span className="text-lg font-bold text-foreground">{formatCurrency(item.amount)}</span>
              </div>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Vigencia: {formatDate(item.startDate)} al {formatDate(item.endDate)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
