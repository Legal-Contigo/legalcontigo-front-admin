"use client";

import Link from "next/link";
import { Badge } from "@/shared/components/ui/badge";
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
import { useClientEstimatesList } from "@/shared/hooks/use-estimates";
import { useClientInvoicesList } from "@/shared/hooks/use-invoices";
import { formatBsCurrency } from "@/shared/lib/currency";
import type { ApiEstimate, ApiInvoice, EstimateStatus } from "@/shared/lib/api/types";

const estimateStatusMap: Record<EstimateStatus, string> = {
  1: "Pendiente",
  2: "En proceso",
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
      <section className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Mis finanzas</h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Presupuestos e invoices asociados a tus asesorías legales.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Presupuestos</CardDescription>
            <CardTitle className="text-3xl">{estimates.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Facturas</CardDescription>
            <CardTitle className="text-3xl">{invoices.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pagadas</CardDescription>
            <CardTitle className="text-3xl">{paidInvoices}</CardTitle>
          </CardHeader>
        </Card>
      </section>

      <Tabs defaultValue="estimates" className="space-y-4">
        <TabsList>
          <TabsTrigger value="estimates">Presupuestos ({estimates.length})</TabsTrigger>
          <TabsTrigger value="invoices">Facturas ({invoices.length})</TabsTrigger>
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
      <Card>
        <CardContent className="py-12 text-center text-sm text-muted-foreground">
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
          <Card key={estimate.id}>
            <CardHeader className="gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-2">
                <CardDescription>{estimate.code}</CardDescription>
                <CardTitle className="text-xl">{estimate.subject}</CardTitle>
              </div>
              <Badge variant="outline">{estimateStatusMap[estimate.status] ?? "Desconocido"}</Badge>
            </CardHeader>
            <CardContent className="space-y-5">
              <p className="text-sm leading-6 text-muted-foreground">
                {estimate.description ?? "Sin descripción disponible."}
              </p>
              <dl className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
                <div>
                  <dt className="font-medium text-foreground">Monto</dt>
                  <dd>{formatBsCurrency(estimate.amount)}</dd>
                </div>
                <div>
                  <dt className="font-medium text-foreground">Abogado</dt>
                  <dd>{lawyerName || "Sin abogado visible"}</dd>
                </div>
              </dl>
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
      <Card>
        <CardContent className="py-12 text-center text-sm text-muted-foreground">
          {emptyLabel}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {items.map((invoice) => (
        <Card key={invoice.id}>
          <CardHeader className="gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <CardDescription>{invoice.number ?? `Factura #${invoice.id}`}</CardDescription>
              <CardTitle className="text-xl">Control {invoice.nro_control ?? "Pendiente"}</CardTitle>
            </div>
            <Badge variant={invoice.status === "Pagada" ? "default" : "outline"}>{invoice.status}</Badge>
          </CardHeader>
          <CardContent className="space-y-5">
            <dl className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
              <div>
                <dt className="font-medium text-foreground">Total</dt>
                <dd>{formatBsCurrency(invoice.total)}</dd>
              </div>
              <div>
                <dt className="font-medium text-foreground">Cliente</dt>
                <dd>{invoice.client ?? "Sin cliente visible"}</dd>
              </div>
            </dl>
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