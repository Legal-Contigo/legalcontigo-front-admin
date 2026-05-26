"use client";

import * as React from "react";
import { DollarSign, FileText, Printer, XCircle, CheckCircle, Clock } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import type { ApiInvoiceDetail } from "@/shared/lib/api/types";
import { formatBsCurrency } from "@/shared/lib/currency";

interface InvoiceHeaderProps {
  invoice: ApiInvoiceDetail;
  canPay: boolean;
  remainingAmount: number;
  onPay: () => void;
}

export function InvoiceHeader({ invoice, canPay, remainingAmount, onPay }: InvoiceHeaderProps) {
  const isPending = !invoice.cancelled && remainingAmount > 0;

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-card/30 backdrop-blur-md border border-border/40 p-5 rounded-2xl shadow-sm transition-all hover:border-border/60">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 dark:bg-primary/10 dark:border-primary/30 dark:shadow-[0_0_15px_rgba(208,186,147,0.08)]">
          <FileText className="h-6 w-6 text-primary" />
        </div>
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Factura {invoice.number ?? "Pendiente de correlativo"}
            </h1>
            <div className="flex flex-wrap items-center gap-1.5">
              {invoice.cancelled ? (
                <Badge variant="outline" className="border-destructive/20 bg-destructive/10 text-destructive dark:border-destructive/30 dark:bg-destructive/5 dark:text-red-400 font-semibold px-2.5 py-1 rounded-full gap-1.5 backdrop-blur-sm shadow-sm shadow-destructive/5">
                  <XCircle className="h-3.5 w-3.5" /> Anulada
                </Badge>
              ) : isPending ? (
                <Badge variant="outline" className="relative border-amber-500/20 bg-amber-500/10 text-amber-600 dark:border-amber-500/30 dark:bg-amber-500/5 dark:text-amber-400 font-semibold px-2.5 py-1 rounded-full gap-1.5 backdrop-blur-sm shadow-sm shadow-amber-500/5 overflow-visible">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                  </span>
                  <Clock className="h-3.5 w-3.5" /> Pendiente
                </Badge>
              ) : (
                <Badge variant="outline" className="border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/5 dark:text-emerald-400 font-semibold px-2.5 py-1 rounded-full gap-1.5 backdrop-blur-sm shadow-sm shadow-emerald-500/5">
                  <CheckCircle className="h-3.5 w-3.5" /> Pagada
                </Badge>
              )}
              {invoice.printed && (
                <Badge variant="outline" className="border-blue-500/20 bg-blue-500/10 text-blue-600 dark:border-blue-500/30 dark:bg-blue-500/5 dark:text-blue-400 font-semibold px-2.5 py-1 rounded-full gap-1.5 backdrop-blur-sm shadow-sm shadow-blue-500/5">
                  <Printer className="h-3.5 w-3.5" /> Impresa
                </Badge>
              )}
            </div>
          </div>
          <p className="text-sm text-muted-foreground font-medium">
            Control: <span className="font-mono text-foreground/80">{invoice.nro_control ?? "Pendiente"}</span>
            {invoice.series && (
              <>
                <span className="mx-2 text-muted-foreground/40">•</span>
                Serie: <span className="font-semibold text-foreground/80">{invoice.series}</span>
              </>
            )}
          </p>
        </div>
      </div>
      <div className="flex items-center shrink-0">
        {canPay ? (
          <Button 
            onClick={onPay} 
            className="w-full sm:w-auto bg-primary text-primary-foreground hover:bg-primary/95 font-semibold tracking-wide shadow-md shadow-primary/10 hover:shadow-primary/20 active:shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all rounded-xl px-5 py-2.5 flex items-center justify-center gap-2 cursor-pointer"
          >
            <DollarSign className="h-4.5 w-4.5 shrink-0" />
            Pagar saldo {formatBsCurrency(remainingAmount)}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
