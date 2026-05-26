"use client";

import * as React from "react";
import { User, Receipt, Globe, Calendar, Layers, DollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Separator } from "@/shared/components/ui/separator";
import type { ApiInvoiceDetail } from "@/shared/lib/api/types";
import { formatBsCurrency, formatExchangeRate } from "@/shared/lib/currency";

interface InvoiceSidebarProps {
  invoice: ApiInvoiceDetail;
  paidAmount: number;
  remainingAmount: number;
  showFinancialBreakdown: boolean;
}

function toNumber(value: string | number | null | undefined): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }
  if (typeof value === "string") {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function InvoiceSidebar({
  invoice,
  paidAmount,
  remainingAmount,
  showFinancialBreakdown,
}: InvoiceSidebarProps) {
  const totalToPay = toNumber(invoice.total_to_pay);
  const percentPaid = totalToPay > 0 ? Math.min((paidAmount / totalToPay) * 100, 100) : 0;
  const isPaidFull = remainingAmount <= 0 && totalToPay > 0;

  // Initial for client avatar
  const clientInitial = invoice.client_name ? invoice.client_name.charAt(0).toUpperCase() : "C";

  return (
    <div className="space-y-6">
      {/* CARD 1: RESUMEN FINANCIERO */}
      <Card className="overflow-hidden border border-border/40 bg-card/30 backdrop-blur-md shadow-sm transition-all hover:border-border/60">
        <CardHeader className="pb-3 bg-gradient-to-b from-primary/[0.03] to-transparent dark:from-primary/[0.01]">
          <CardTitle className="text-base font-bold tracking-tight text-foreground flex items-center gap-2">
            <DollarSign className="h-4.5 w-4.5 text-primary" />
            Resumen Financiero
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-2">
          {/* visual outstanding indicator */}
          {showFinancialBreakdown && totalToPay > 0 && (
            <div className="space-y-1.5 p-3 rounded-xl bg-muted/30 border border-border/20">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground font-medium">Progreso de pago</span>
                <span className="font-semibold text-foreground">
                  {percentPaid.toFixed(0)}% ({formatBsCurrency(paidAmount)} abonado)
                </span>
              </div>
              <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted border border-border/10">
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${
                    isPaidFull
                      ? "bg-gradient-to-r from-emerald-500 to-teal-500 shadow-md shadow-emerald-500/10"
                      : "bg-gradient-to-r from-emerald-500 via-amber-500 to-amber-600 shadow-md shadow-amber-500/10"
                  }`}
                  style={{ width: `${percentPaid}%` }}
                />
              </div>
              {remainingAmount > 0 && (
                <p className="text-[10px] text-right text-amber-500 font-medium">
                  Resta {formatBsCurrency(remainingAmount)} por abonar
                </p>
              )}
            </div>
          )}

          {/* financial variables */}
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium text-foreground">{formatBsCurrency(invoice.sub_total)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Base Imponible</span>
              <span className="font-medium text-foreground">{formatBsCurrency(invoice.base_amount)}</span>
            </div>
            {showFinancialBreakdown && (
              <>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Monto Exento</span>
                  <span className="font-medium text-foreground">{formatBsCurrency(invoice.exempt_amount)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Monto Abonado</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {formatBsCurrency(paidAmount)}
                  </span>
                </div>
                {remainingAmount > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Saldo Pendiente</span>
                    <span className="font-semibold text-amber-600 dark:text-amber-400">
                      {formatBsCurrency(remainingAmount)}
                    </span>
                  </div>
                )}
              </>
            )}
            
            <Separator className="my-2" />

            <div className="flex justify-between items-end pt-1">
              <div className="space-y-0.5">
                <span className="text-sm font-bold text-foreground">Total a Pagar</span>
                <p className="text-[10px] text-muted-foreground font-medium">Impuestos incluidos</p>
              </div>
              <span className="text-2xl font-black tracking-tight text-primary dark:text-gold-dark">
                {formatBsCurrency(invoice.total_to_pay)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* CARD 2: INFORMACIÓN GENERAL */}
      <Card className="border border-border/40 bg-card/30 backdrop-blur-md shadow-sm transition-all hover:border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold tracking-tight text-foreground flex items-center gap-2">
            <Receipt className="h-4.5 w-4.5 text-primary" />
            Información General
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-1">
          {/* Premium Client Display */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/40 border border-border/20">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-accent/20 dark:from-primary/20 dark:to-accent/30 border border-primary/10">
              <span className="text-sm font-extrabold text-primary dark:text-gold">{clientInitial}</span>
            </div>
            <div className="space-y-0.5 overflow-hidden">
              <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Cliente</p>
              <p className="text-sm font-bold text-foreground truncate">{invoice.client_name ?? "—"}</p>
            </div>
          </div>

          {/* Details list */}
          <div className="space-y-3.5 text-sm">
            <div className="flex items-start gap-3">
              <Layers className="h-4 w-4 text-muted-foreground/75 mt-0.5" />
              <div className="space-y-0.5">
                <span className="text-xs text-muted-foreground font-medium">Nro. de Control</span>
                <p className="font-mono font-semibold text-foreground text-xs">{invoice.nro_control ?? "Pendiente"}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Globe className="h-4 w-4 text-muted-foreground/75 mt-0.5" />
              <div className="space-y-0.5">
                <span className="text-xs text-muted-foreground font-medium">Tasa de Cambio</span>
                <p className="font-semibold text-foreground">{formatExchangeRate(invoice.dollar)}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="h-4 w-4 text-muted-foreground/75 mt-0.5" />
              <div className="space-y-0.5">
                <span className="text-xs text-muted-foreground font-medium">Fecha de Tasa</span>
                <p className="font-semibold text-foreground">{invoice.dollar_date ?? "—"}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
