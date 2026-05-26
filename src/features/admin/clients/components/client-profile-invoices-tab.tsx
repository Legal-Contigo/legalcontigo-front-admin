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

function renderProfileStatusBadge(status: ApiInvoice["status"]) {
  if (status === "Cancelada" || status === "Anulada") {
    return (
      <Badge variant="outline" className="border-destructive/20 bg-destructive/10 text-destructive dark:border-destructive/30 dark:bg-destructive/5 dark:text-red-400 font-semibold px-2.5 py-0.5 rounded-full text-[10px]">
        Cancelada
      </Badge>
    );
  }

  if (status === "Pagada") {
    return (
      <Badge variant="outline" className="border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/5 dark:text-emerald-400 font-semibold px-2.5 py-0.5 rounded-full text-[10px]">
        Pagada
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className="border-amber-500/20 bg-amber-500/10 text-amber-600 dark:border-amber-500/30 dark:bg-amber-500/5 dark:text-amber-400 font-semibold px-2.5 py-0.5 rounded-full text-[10px]">
      Pendiente
    </Badge>
  );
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
          className="rounded-xl border border-border/50 border-l-4 border-l-primary bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-foreground">{invoice.number ?? `Factura #${invoice.id}`}</p>
                {renderProfileStatusBadge(invoice.status)}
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