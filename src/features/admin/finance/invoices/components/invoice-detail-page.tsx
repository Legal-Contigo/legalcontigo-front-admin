"use client";

import Link from "next/link";
import * as React from "react";
import { ArrowLeft, FileText } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useInvoiceDetail } from "@/shared/hooks/use-invoices";
import type { ApiInvoiceDetail } from "@/shared/lib/api/types";
import { InvoicePaymentDialog } from "./invoice-payment-dialog";
import { InvoiceHeader } from "./invoice-detail-header";
import { InvoiceSidebar } from "./invoice-detail-sidebar";
import { InvoiceItemsTable, InvoiceTaxesTable, InvoicePaymentsTable } from "./invoice-detail-tables";

interface InvoiceDetailPageProps {
  invoiceId: string;
  backHref?: string;
  allowPayments?: boolean;
  showFinancialBreakdown?: boolean;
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

function getPaidAmount(invoice: ApiInvoiceDetail): number {
  return invoice.payments.reduce((sum, payment) => sum + toNumber(payment.amount), 0);
}

function InvoiceDetailSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <Skeleton className="h-8 w-40 rounded-lg" />
      <Skeleton className="h-28 w-full rounded-2xl" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
        </div>
        <div className="space-y-6">
          <Skeleton className="h-80 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    </div>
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
      <Card className="border border-border/40 bg-card/30 backdrop-blur-md shadow-sm">
        <CardContent className="flex flex-col items-center justify-center gap-4 py-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive shadow-sm">
            <FileText className="h-7 w-7" />
          </div>
          <div className="space-y-1.5 max-w-sm">
            <h2 className="text-xl font-bold tracking-tight text-foreground">No se pudo cargar la factura</h2>
            <p className="text-sm text-muted-foreground">
              Verifica los permisos de tu sesión o la disponibilidad del servidor de base de datos.
            </p>
          </div>
          <Button asChild variant="outline" className="mt-2 rounded-xl px-5">
            <Link href={backHref}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver a facturas
            </Link>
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
    <div className="space-y-6 animate-fade-in">
      <Button asChild variant="ghost" size="sm" className="group -ml-2 text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
        <Link href={backHref} className="flex items-center">
          <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Volver a facturas
        </Link>
      </Button>

      <InvoiceHeader
        invoice={invoice}
        canPay={canPay}
        remainingAmount={remainingAmount}
        onPay={() => setIsPaymentDialogOpen(true)}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          <InvoiceItemsTable items={invoice.items} />
          {showFinancialBreakdown ? <InvoiceTaxesTable taxes={invoice.taxes} /> : null}
          <InvoicePaymentsTable payments={invoice.payments} />
        </div>
        <div>
          <InvoiceSidebar
            invoice={invoice}
            paidAmount={paidAmount}
            remainingAmount={remainingAmount}
            showFinancialBreakdown={showFinancialBreakdown}
          />
        </div>
      </div>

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
