"use client";

import Link from "next/link";
import * as React from "react";
import { ArrowLeft, DollarSign, FileText, Printer, XCircle, CheckCircle } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Separator } from "@/shared/components/ui/separator";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { useInvoiceDetail } from "@/shared/hooks/use-invoices";
import type { ApiInvoiceDetail } from "@/shared/lib/api/types";
import { formatBsCurrency, formatExchangeRate } from "@/shared/lib/currency";
import { InvoicePaymentDialog } from "./invoice-payment-dialog";

interface InvoiceDetailPageProps {
  invoiceId: string;
  backHref?: string;
  allowPayments?: boolean;
  showFinancialBreakdown?: boolean;
}

function toNumber(value: string | number | null | undefined) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  if (typeof value === "string") {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

function getPaidAmount(invoice: ApiInvoiceDetail) {
  return invoice.payments.reduce((sum, payment) => sum + toNumber(payment.amount), 0);
}

function InvoiceDetailSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}

interface InvoiceHeaderProps {
  invoice: ApiInvoiceDetail;
  canPay: boolean;
  remainingAmount: number;
  onPay: () => void;
}

function InvoiceHeader({ invoice, canPay, remainingAmount, onPay }: InvoiceHeaderProps) {
  const isPending = !invoice.cancelled && remainingAmount > 0;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-petroleo/10">
          <FileText className="h-5 w-5 text-petroleo" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-petroleo sm:text-2xl">
            Factura {invoice.number ?? "Pendiente de correlativo"}
          </h1>
          <p className="text-sm text-muted-foreground">
            Control: {invoice.nro_control ?? "Pendiente"}
            {invoice.series && ` · Serie: ${invoice.series}`}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {invoice.cancelled ? (
          <Badge variant="destructive">
            <XCircle className="mr-1 h-3 w-3" /> Anulada
          </Badge>
        ) : isPending ? (
          <Badge variant="outline" className="border-amber-300 text-amber-700">
            <XCircle className="mr-1 h-3 w-3" /> Pendiente
          </Badge>
        ) : (
          <Badge variant="default">
            <CheckCircle className="mr-1 h-3 w-3" /> Pagada
          </Badge>
        )}
        {invoice.printed && (
          <Badge variant="secondary">
            <Printer className="mr-1 h-3 w-3" /> Impresa
          </Badge>
        )}
        {canPay ? (
          <Button onClick={onPay} className="bg-petroleo hover:bg-petroleo/90">
            <DollarSign className="mr-2 h-4 w-4" />
            Pagar saldo {formatBsCurrency(remainingAmount)}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function InvoiceSummaryCards({
  invoice,
  showFinancialBreakdown,
}: {
  invoice: ApiInvoiceDetail;
  showFinancialBreakdown: boolean;
}) {
  if (!showFinancialBreakdown) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Monto total</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-bold text-petroleo">{formatBsCurrency(invoice.total)}</span>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Subtotal</CardTitle>
        </CardHeader>
        <CardContent>
          <span className="text-xl font-bold">{formatBsCurrency(invoice.sub_total)}</span>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Base Imponible</CardTitle>
        </CardHeader>
        <CardContent>
          <span className="text-xl font-bold">{formatBsCurrency(invoice.base_amount)}</span>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Total</CardTitle>
        </CardHeader>
        <CardContent>
          <span className="text-xl font-bold text-petroleo">{formatBsCurrency(invoice.total)}</span>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Total a Pagar</CardTitle>
        </CardHeader>
        <CardContent>
          <span className="text-xl font-bold text-green-600">{formatBsCurrency(invoice.total_to_pay)}</span>
        </CardContent>
      </Card>
    </div>
  );
}

interface InvoiceInfoCardProps {
  invoice: ApiInvoiceDetail;
  paidAmount: number;
  remainingAmount: number;
  showFinancialBreakdown: boolean;
}

function InvoiceInfoCard({
  invoice,
  paidAmount,
  remainingAmount,
  showFinancialBreakdown,
}: InvoiceInfoCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Información General</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Cliente</dt>
            <dd className="font-medium">{invoice.client_name ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Nro. Control</dt>
            <dd className="font-mono font-medium">{invoice.nro_control ?? "Pendiente"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Tasa de cambio</dt>
            <dd className="font-medium">{formatExchangeRate(invoice.dollar)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Fecha de Tasa</dt>
            <dd className="font-medium">{invoice.dollar_date ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Serie</dt>
            <dd className="font-medium">{invoice.series ?? "—"}</dd>
          </div>
          {showFinancialBreakdown ? (
            <>
              <div>
                <dt className="text-muted-foreground">Monto Exento</dt>
                <dd className="font-medium">{formatBsCurrency(invoice.exempt_amount)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Monto abonado</dt>
                <dd className="font-medium">{formatBsCurrency(paidAmount)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Saldo pendiente</dt>
                <dd className="font-medium">{formatBsCurrency(remainingAmount)}</dd>
              </div>
            </>
          ) : null}
        </dl>
      </CardContent>
    </Card>
  );
}

function InvoiceItemsTable({ items }: { items: ApiInvoiceDetail["items"] }) {
  if (!items || items.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle className="text-base">Items / Servicios</CardTitle></CardHeader>
        <CardContent><p className="text-sm text-muted-foreground">No hay items registrados.</p></CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Items / Servicios</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Descripción</TableHead>
              <TableHead className="text-right">Cantidad</TableHead>
              <TableHead className="text-right">Exento</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item, idx) => (
              <TableRow key={idx}>
                <TableCell className="font-medium">{item.description}</TableCell>
                <TableCell className="text-right">{item.quantity}</TableCell>
                <TableCell className="text-right">{formatBsCurrency(item.exempt)}</TableCell>
                <TableCell className="text-right font-semibold">{formatBsCurrency(item.total)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function InvoiceTaxesTable({ taxes }: { taxes: ApiInvoiceDetail["taxes"] }) {
  if (!taxes || taxes.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Impuestos</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Impuesto</TableHead>
              <TableHead className="text-right">Porcentaje</TableHead>
              <TableHead className="text-right">Monto</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {taxes.map((tax) => (
              <TableRow key={tax.id}>
                <TableCell className="font-medium">{tax.name ?? `Impuesto #${tax.id}`}</TableCell>
                <TableCell className="text-right">{tax.percentage}%</TableCell>
                <TableCell className="text-right font-semibold">{formatBsCurrency(tax.amount)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function InvoicePaymentsTable({ payments }: { payments: ApiInvoiceDetail["payments"] }) {
  if (!payments || payments.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle className="text-base">Pagos</CardTitle></CardHeader>
        <CardContent><p className="text-sm text-muted-foreground">No hay pagos registrados.</p></CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Pagos</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Código</TableHead>
              <TableHead>Método</TableHead>
              <TableHead>Cuenta</TableHead>
              <TableHead>Referencia</TableHead>
              <TableHead className="text-right">Monto</TableHead>
              <TableHead className="text-right">IGTF</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map((payment, idx) => (
              <TableRow key={idx}>
                <TableCell className="font-mono text-sm">{payment.code ?? "—"}</TableCell>
                <TableCell>{payment.method_payment ?? "—"}</TableCell>
                <TableCell>
                  {payment.account ?? "—"}
                  {payment.nro_account && (
                    <span className="ml-1 text-xs text-muted-foreground">({payment.nro_account})</span>
                  )}
                </TableCell>
                <TableCell className="font-mono text-sm">{payment.reference ?? "—"}</TableCell>
                <TableCell className="text-right font-semibold">{formatBsCurrency(payment.amount)}</TableCell>
                <TableCell className="text-right">{formatBsCurrency(payment.igtf)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function InvoiceDetailPage({
  invoiceId,
  backHref = "/admin/finance/invoices",
  allowPayments = true,
  showFinancialBreakdown = true,
}: InvoiceDetailPageProps) {
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = React.useState(false);
  const { data, isLoading, error } = useInvoiceDetail(invoiceId);

  if (isLoading) return <InvoiceDetailSkeleton />;

  if (error || !data?.data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-start gap-4 py-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-petroleo/10">
            <FileText className="h-6 w-6 text-petroleo" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">No se pudo cargar la factura</h2>
            <p className="text-sm text-muted-foreground">
              Verifica la sesión o la disponibilidad del endpoint.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href={backHref}>Volver a facturas</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const invoice = data.data;
  const paidAmount = getPaidAmount(invoice);
  const remainingAmount = Math.max(toNumber(invoice.total_to_pay) - paidAmount, 0);
  const canPay = allowPayments && !invoice.cancelled && remainingAmount > 0;

  return (
    <div className="space-y-4 sm:space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href={backHref}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Volver a facturas
        </Link>
      </Button>

      <InvoiceHeader
        invoice={invoice}
        canPay={canPay}
        remainingAmount={remainingAmount}
        onPay={() => setIsPaymentDialogOpen(true)}
      />
      <Separator />
      <InvoiceSummaryCards invoice={invoice} showFinancialBreakdown={showFinancialBreakdown} />
      <InvoiceInfoCard
        invoice={invoice}
        paidAmount={paidAmount}
        remainingAmount={remainingAmount}
        showFinancialBreakdown={showFinancialBreakdown}
      />
      <InvoiceItemsTable items={invoice.items} />
      {showFinancialBreakdown ? <InvoiceTaxesTable taxes={invoice.taxes} /> : null}
      <InvoicePaymentsTable payments={invoice.payments} />
      {allowPayments ? (
        <InvoicePaymentDialog
          invoice={invoice}
          open={isPaymentDialogOpen}
          onOpenChange={setIsPaymentDialogOpen}
          remainingAmount={remainingAmount}
        />
      ) : null}
    </div>
  );
}
