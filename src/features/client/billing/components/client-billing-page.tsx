"use client";

import Link from "next/link";
import { Badge } from "@/shared/components/ui/badge";
import { PortalHeroBanner } from "@/features/shared/components";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { CreditCard, ReceiptText, WalletCards } from "lucide-react";
import { useClientEstimatesList } from "@/shared/hooks/use-estimates";
import { useClientInvoicesList } from "@/shared/hooks/use-invoices";
import { formatBsCurrency } from "@/shared/lib/currency";
import type { ApiEstimate, ApiInvoice, EstimateStatus } from "@/shared/lib/api/types";

const estimateStatusMap: Record<EstimateStatus, string> = {
  1: "Pendiente",
  2: "Rechazado",
  3: "Aceptado",
};

function ClientBillingSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-9 w-56" />
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index}>
            <CardHeader className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-24" />
            </CardHeader>
          </Card>
        ))}
      </div>
      <Skeleton className="h-10 w-64" />
      <div className="grid gap-4 xl:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardHeader className="space-y-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-6 w-40" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function ClientBillingPage() {
  const estimatesQuery = useClientEstimatesList({ per_page: 20 });
  const invoicesQuery = useClientInvoicesList({ per_page: 20 });

  const estimates = estimatesQuery.data?.data ?? [];
  const invoices = invoicesQuery.data?.data ?? [];
  const paidInvoices = invoices.filter((invoice) => invoice.status === "Pagada").length;

  if (estimatesQuery.isLoading || invoicesQuery.isLoading) {
    return <ClientBillingSkeleton />;
  }

  return (
    <div className="space-y-6">
      <PortalHeroBanner
        eyebrow="Cliente"
        title="Finanzas del servicio"
        description="Consulte presupuestos y facturas vinculados a sus asesorías legales, con acceso rápido al detalle de cada documento."
        metrics={[
          {
            label: "Presupuestos",
            value: String(estimates.length),
            icon: <WalletCards className="h-4 w-4" />,
            helper: "Cotizaciones emitidas",
          },
          {
            label: "Facturas",
            value: String(invoices.length),
            icon: <ReceiptText className="h-4 w-4" />,
            helper: "Documentos generados",
          },
          {
            label: "Pagadas",
            value: String(paidInvoices),
            icon: <CreditCard className="h-4 w-4" />,
            helper: "Facturas cerradas",
          },
        ]}
      />

      <Tabs defaultValue="estimates" className="space-y-4">
        <TabsList variant="line" className="border-b border-border/60">
          <TabsTrigger value="estimates" className="px-4 py-2.5 after:bg-petroleo data-[state=active]:text-petroleo">
            Presupuestos ({estimates.length})
          </TabsTrigger>
          <TabsTrigger value="invoices" className="px-4 py-2.5 after:bg-petroleo data-[state=active]:text-petroleo">
            Facturas ({invoices.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="estimates">
          <PortalEstimatesGrid
            items={estimates}
            emptyLabel="Todavía no tenés presupuestos registrados."
            hrefBase="/client/billing/estimates"
          />
        </TabsContent>

        <TabsContent value="invoices">
          <PortalInvoicesGrid
            items={invoices}
            emptyLabel="Todavía no tenés facturas asociadas."
            hrefBase="/client/billing/invoices"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface PortalEstimatesGridProps {
  items: ApiEstimate[];
  emptyLabel: string;
  hrefBase: string;
}

function PortalEstimatesGrid({ items, emptyLabel, hrefBase }: PortalEstimatesGridProps) {
  if (!items.length) {
    return (
      <Card className="overflow-hidden border-dashed border-border/70 bg-muted/20">
        <CardContent className="py-14 text-center text-sm leading-6 text-muted-foreground">
          {emptyLabel}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {items.map((estimate) => {
        const lawyerName = typeof estimate.lawyer === "string"
          ? estimate.lawyer
          : estimate.lawyer?.name ?? `${estimate.lawyer?.first_names ?? ""} ${estimate.lawyer?.last_names ?? ""}`.trim();

        return (
          <Card key={estimate.id} className="overflow-hidden rounded-3xl border border-border/70 bg-card/95 shadow-sm">
            <CardHeader className="gap-4 border-b border-border/60 bg-muted/20 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-2">
                <CardDescription>{estimate.code}</CardDescription>
                <CardTitle className="text-xl">{estimate.subject}</CardTitle>
              </div>
              <Badge variant="outline">{estimateStatusMap[estimate.status] ?? "Desconocido"}</Badge>
            </CardHeader>
            <CardContent className="space-y-5 p-6">
              <p className="text-sm leading-6 text-muted-foreground">
                {estimate.description ?? "Sin descripción disponible."}
              </p>
              <div className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
                <div className="rounded-2xl border border-border/60 bg-muted/15 p-4">
                  <dt className="font-medium text-foreground">Monto</dt>
                  <dd className="mt-2">{formatBsCurrency(estimate.amount)}</dd>
                </div>
                <div className="rounded-2xl border border-border/60 bg-muted/15 p-4">
                  <dt className="font-medium text-foreground">Abogado</dt>
                  <dd className="mt-2">{lawyerName || "Sin abogado visible"}</dd>
                </div>
              </div>
              <div className="flex justify-end">
                <Button asChild variant="outline">
                  <Link href={`${hrefBase}/${estimate.id}`}>Ver detalle</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

interface PortalInvoicesGridProps {
  items: ApiInvoice[];
  emptyLabel: string;
  hrefBase: string;
}

function PortalInvoicesGrid({ items, emptyLabel, hrefBase }: PortalInvoicesGridProps) {
  if (!items.length) {
    return (
      <Card className="overflow-hidden border-dashed border-border/70 bg-muted/20">
        <CardContent className="py-14 text-center text-sm leading-6 text-muted-foreground">
          {emptyLabel}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {items.map((invoice) => (
        <Card key={invoice.id} className="overflow-hidden rounded-3xl border border-border/70 bg-card/95 shadow-sm">
          <CardHeader className="gap-4 border-b border-border/60 bg-muted/20 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <CardDescription>{invoice.number ?? `Factura #${invoice.id}`}</CardDescription>
              <CardTitle className="text-xl">Control {invoice.nro_control ?? "Pendiente"}</CardTitle>
            </div>
            <Badge variant={invoice.status === "Pagada" ? "default" : "outline"}>{invoice.status}</Badge>
          </CardHeader>
          <CardContent className="space-y-5 p-6">
            <div className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
              <div className="rounded-2xl border border-border/60 bg-muted/15 p-4">
                <dt className="font-medium text-foreground">Total</dt>
                <dd className="mt-2">{formatBsCurrency(invoice.total)}</dd>
              </div>
              <div className="rounded-2xl border border-border/60 bg-muted/15 p-4">
                <dt className="font-medium text-foreground">Cliente</dt>
                <dd className="mt-2">{invoice.client ?? "Sin cliente visible"}</dd>
              </div>
            </div>
            <div className="flex justify-end">
              <Button asChild variant="outline">
                <Link href={`${hrefBase}/${invoice.id}`}>Ver detalle</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}