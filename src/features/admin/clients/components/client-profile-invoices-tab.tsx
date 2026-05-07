"use client";

import { Badge } from "@/shared/components/ui/badge";
import { formatBsCurrency } from "@/shared/lib/currency";
import type { ApiInvoice } from "@/shared/lib/api/types";

interface ClientProfileInvoicesTabProps {
  invoices: ApiInvoice[];
  invoiceUnavailable: boolean;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("es-VE", { year: "numeric", month: "short", day: "numeric" });
}

function getStatusVariant(status: ApiInvoice["status"]) {
  if (status === "Pagada") return "default" as const;
  return "outline" as const;
}

export function ClientProfileInvoicesTab({ invoices, invoiceUnavailable }: ClientProfileInvoicesTabProps) {
  if (invoiceUnavailable) {
    return <p className="py-8 text-center text-sm text-muted-foreground">No se pudieron consultar las facturas del cliente.</p>;
  }

  if (invoices.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">Sin facturas registradas.</p>;
  }

  return (
    <div className="space-y-3">
      {invoices.map((invoice) => (
        <div
          key={invoice.id}
          className="rounded-xl border border-border/50 border-l-4 border-l-petroleo bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-foreground">{invoice.number ?? `Factura #${invoice.id}`}</p>
                <Badge variant={getStatusVariant(invoice.status)}>{invoice.status}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {invoice.nro_control ? `Control ${invoice.nro_control}` : "Sin nro. de control"}
                {invoice.series ? ` · Serie ${invoice.series}` : ""}
              </p>
              <p className="text-xs text-muted-foreground">Emitida el {formatDate(invoice.date)}</p>
            </div>
            <span className="text-lg font-bold text-foreground">
              {formatBsCurrency(invoice.total, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}