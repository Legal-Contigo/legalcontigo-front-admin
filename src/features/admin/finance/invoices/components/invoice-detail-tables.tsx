"use client";

import * as React from "react";
import { Layers, Percent, CreditCard, Coins } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { Badge } from "@/shared/components/ui/badge";
import type { ApiInvoiceDetail } from "@/shared/lib/api/types";
import { formatBsCurrency } from "@/shared/lib/currency";

interface InvoiceItemsTableProps {
  items: ApiInvoiceDetail["items"];
}

export function InvoiceItemsTable({ items }: InvoiceItemsTableProps) {
  if (!items || items.length === 0) {
    return (
      <Card className="border border-border/40 bg-card/30 backdrop-blur-md shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Layers className="h-4.5 w-4.5 text-primary" />
            Servicios / Items
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground py-4 text-center">No hay items registrados en esta factura.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border border-border/40 bg-card/30 backdrop-blur-md shadow-sm overflow-hidden transition-all hover:border-border/60">
      <CardHeader className="pb-3 bg-gradient-to-b from-primary/[0.02] to-transparent">
        <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
          <Layers className="h-4.5 w-4.5 text-primary" />
          Servicios / Items en Factura
          <Badge variant="secondary" className="ml-1 text-[10px] px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground border border-border/20">
            {items.length} {items.length === 1 ? "item" : "items"}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="border-b border-border/40">
                <TableHead className="py-3 pl-5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Descripción</TableHead>
                <TableHead className="py-3 text-right text-xs font-bold text-muted-foreground uppercase tracking-wider w-[100px]">Cantidad</TableHead>
                <TableHead className="py-3 text-right text-xs font-bold text-muted-foreground uppercase tracking-wider w-[120px]">Exento</TableHead>
                <TableHead className="py-3 pr-5 text-right text-xs font-bold text-muted-foreground uppercase tracking-wider w-[150px]">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item, idx) => (
                <TableRow key={idx} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                  <TableCell className="py-3.5 pl-5 font-semibold text-foreground text-sm">{item.description}</TableCell>
                  <TableCell className="py-3.5 text-right font-medium text-foreground/80">{item.quantity}</TableCell>
                  <TableCell className="py-3.5 text-right text-muted-foreground font-medium">{formatBsCurrency(item.exempt)}</TableCell>
                  <TableCell className="py-3.5 pr-5 text-right font-bold text-primary dark:text-gold-dark">{formatBsCurrency(item.total)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

interface InvoiceTaxesTableProps {
  taxes: ApiInvoiceDetail["taxes"];
}

export function InvoiceTaxesTable({ taxes }: InvoiceTaxesTableProps) {
  if (!taxes || taxes.length === 0) return null;

  return (
    <Card className="border border-border/40 bg-card/30 backdrop-blur-md shadow-sm overflow-hidden transition-all hover:border-border/60">
      <CardHeader className="pb-3 bg-gradient-to-b from-primary/[0.02] to-transparent">
        <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
          <Percent className="h-4.5 w-4.5 text-primary" />
          Impuestos Aplicados
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="border-b border-border/40">
                <TableHead className="py-3 pl-5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Impuesto</TableHead>
                <TableHead className="py-3 text-right text-xs font-bold text-muted-foreground uppercase tracking-wider w-[150px]">Porcentaje</TableHead>
                <TableHead className="py-3 pr-5 text-right text-xs font-bold text-muted-foreground uppercase tracking-wider w-[200px]">Monto</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {taxes.map((tax) => (
                <TableRow key={tax.id} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                  <TableCell className="py-3.5 pl-5 font-semibold text-foreground text-sm">{tax.name ?? `Impuesto #${tax.id}`}</TableCell>
                  <TableCell className="py-3.5 text-right font-bold text-foreground/80">{tax.percentage}%</TableCell>
                  <TableCell className="py-3.5 pr-5 text-right font-bold text-primary dark:text-gold-dark">{formatBsCurrency(tax.amount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

interface InvoicePaymentsTableProps {
  payments: ApiInvoiceDetail["payments"];
}

export function InvoicePaymentsTable({ payments }: InvoicePaymentsTableProps) {
  if (!payments || payments.length === 0) {
    return (
      <Card className="border border-border/40 bg-card/30 backdrop-blur-md shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <CreditCard className="h-4.5 w-4.5 text-primary" />
            Historial de Pagos
          </CardTitle>
        </CardHeader>
        <CardContent className="py-6 text-center">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-muted border border-border/30 mb-3">
            <Coins className="h-5 w-5 text-muted-foreground/60" />
          </div>
          <p className="text-sm text-muted-foreground font-medium">No se han registrado pagos para esta factura aún.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border border-border/40 bg-card/30 backdrop-blur-md shadow-sm overflow-hidden transition-all hover:border-border/60">
      <CardHeader className="pb-3 bg-gradient-to-b from-primary/[0.02] to-transparent">
        <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
          <CreditCard className="h-4.5 w-4.5 text-primary" />
          Historial de Transacciones
          <Badge variant="secondary" className="ml-1 text-[10px] px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground border border-border/20">
            {payments.length} {payments.length === 1 ? "pago" : "pagos"}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="border-b border-border/40">
                <TableHead className="py-3 pl-5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Código</TableHead>
                <TableHead className="py-3 text-xs font-bold text-muted-foreground uppercase tracking-wider">Método</TableHead>
                <TableHead className="py-3 text-xs font-bold text-muted-foreground uppercase tracking-wider">Cuenta</TableHead>
                <TableHead className="py-3 text-xs font-bold text-muted-foreground uppercase tracking-wider">Referencia</TableHead>
                <TableHead className="py-3 text-right text-xs font-bold text-muted-foreground uppercase tracking-wider w-[120px]">IGTF</TableHead>
                <TableHead className="py-3 pr-5 text-right text-xs font-bold text-muted-foreground uppercase tracking-wider w-[150px]">Monto</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment, idx) => (
                <TableRow key={idx} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                  <TableCell className="py-3.5 pl-5 font-mono text-xs font-bold text-foreground/80">{payment.code ?? "—"}</TableCell>
                  <TableCell className="py-3.5">
                    <Badge variant="outline" className="border-primary/10 bg-primary/5 text-primary dark:text-gold dark:border-gold/15 dark:bg-gold/5 font-semibold text-xs py-0.5 px-2 rounded-md">
                      {payment.method_payment ?? "—"}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3.5 text-sm font-medium text-foreground/80">
                    {payment.account ?? "—"}
                    {payment.nro_account && (
                      <span className="ml-1.5 font-mono text-xs text-muted-foreground">({payment.nro_account})</span>
                    )}
                  </TableCell>
                  <TableCell className="py-3.5 font-mono text-xs text-muted-foreground/90">{payment.reference ?? "—"}</TableCell>
                  <TableCell className="py-3.5 text-right font-medium text-muted-foreground">{formatBsCurrency(payment.igtf)}</TableCell>
                  <TableCell className="py-3.5 pr-5 text-right font-bold text-emerald-600 dark:text-emerald-400">{formatBsCurrency(payment.amount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
