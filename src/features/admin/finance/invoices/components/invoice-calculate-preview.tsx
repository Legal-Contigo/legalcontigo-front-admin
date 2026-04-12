"use client";

import * as React from "react";

import { Separator } from "@/shared/components/ui/separator";
import type { CalculateInvoiceResponse } from "@/shared/lib/api/types";

import { formatInvoiceCurrency } from "./invoice-create-schema";

interface InvoiceCalculatePreviewProps {
  result: CalculateInvoiceResponse["data"];
}

export function InvoiceCalculatePreview({ result }: InvoiceCalculatePreviewProps) {
  return (
    <div className="rounded-lg border border-border/60 bg-muted/40 p-4 text-sm">
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        <span className="text-muted-foreground">Subtotal</span>
        <span className="text-right font-medium">{formatInvoiceCurrency(result.sub_total)}</span>
        <span className="text-muted-foreground">Exento</span>
        <span className="text-right">{formatInvoiceCurrency(result.exempt_amount)}</span>
        <span className="text-muted-foreground">Base imponible</span>
        <span className="text-right">{formatInvoiceCurrency(result.base_amount)}</span>
        {result.taxes.map((tax) => (
          <React.Fragment key={tax.tax_id}>
            <span className="text-muted-foreground">{tax.name}</span>
            <span className="text-right">
              {tax.calculation === "LESS" ? "-" : ""}
              {formatInvoiceCurrency(tax.amount)}
            </span>
          </React.Fragment>
        ))}
        {result.total_igtf > 0 ? (
          <>
            <span className="text-muted-foreground">IGTF</span>
            <span className="text-right">{formatInvoiceCurrency(result.total_igtf)}</span>
          </>
        ) : null}
        <Separator className="col-span-2 my-1" />
        <span className="font-semibold">Total</span>
        <span className="text-right font-semibold">{formatInvoiceCurrency(result.total)}</span>
        <span className="font-semibold text-petroleo">Total a pagar</span>
        <span className="text-right font-bold text-petroleo">
          {formatInvoiceCurrency(result.total_to_pay)}
        </span>
      </div>
    </div>
  );
}