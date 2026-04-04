"use client";

import { DollarSign, CreditCard, Receipt } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import type { ClientPaymentMock } from "@/features/admin/clients/types/client-detail";

interface ClientProfilePaymentsTabProps {
  payments: ClientPaymentMock[];
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("es-VE", { year: "numeric", month: "short", day: "numeric" });
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("es-VE", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
}

function getStatusConfig(status: ClientPaymentMock["status"]) {
  if (status === "paid") return { label: "Pagado", variant: "default" as const, color: "text-success", icon: DollarSign };
  if (status === "pending") return { label: "Pendiente", variant: "outline" as const, color: "text-warning", icon: CreditCard };
  return { label: "Reembolsado", variant: "outline" as const, color: "text-muted-foreground", icon: Receipt };
}

const STATUS_BORDER_MAP: Record<string, string> = {
  paid: "border-l-success",
  pending: "border-l-warning",
  refunded: "border-l-muted-foreground",
};

export function ClientProfilePaymentsTab({ payments }: ClientProfilePaymentsTabProps) {
  if (payments.length === 0) {
    return <p className="text-sm text-muted-foreground py-8 text-center">Sin pagos registrados.</p>;
  }

  return (
    <div className="space-y-3">
      {payments.map((payment) => {
        const config = getStatusConfig(payment.status);
        const Icon = config.icon;

        return (
          <div
            key={payment.id}
            className={`rounded-xl border border-border/50 bg-card p-4 shadow-sm border-l-4 ${STATUS_BORDER_MAP[payment.status] ?? "border-l-border"} hover:shadow-md transition-shadow`}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted/50 ${config.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="space-y-0.5">
                  <p className="font-semibold text-foreground">{payment.concept}</p>
                  <p className="text-xs text-muted-foreground">{payment.method} · Factura {payment.invoiceId}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(payment.paidAt)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={config.variant}>{config.label}</Badge>
                <span className="text-lg font-bold text-foreground">{formatCurrency(payment.amount)}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
