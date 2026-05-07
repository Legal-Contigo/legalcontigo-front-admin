"use client";

import Link from "next/link";
import { UserRoundSearch } from "lucide-react";
import { buildClientDetailMock } from "@/features/admin/clients/lib/client-detail-mocks";
import { mapApiPriorityToUi, mapApiStatusToUi, mapApiSubjectToUi } from "@/features/admin/cases/lib/case-api-mappers";
import type { ClientCaseHistoryMock, ClientInvoiceSummary } from "@/features/admin/clients/types/client-detail";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useCasesList } from "@/shared/hooks/use-cases";
import { useInvoicesList } from "@/shared/hooks/use-invoices";
import { useClientDetail } from "@/shared/hooks/use-clients";
import type { ApiCaseListItem, ApiInvoice } from "@/shared/lib/api/types";
import { ClientProfileBanner } from "./client-profile-banner";
import { ClientProfileTabs } from "./client-profile-tabs";

interface ClientDetailPageProps {
  clientId: string;
}

function ClientDetailSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-44 w-full rounded-2xl" />
      <div className="flex gap-3 pt-10">
        <Skeleton className="h-10 w-24 rounded-full" />
        <Skeleton className="h-10 w-24 rounded-full" />
        <Skeleton className="h-10 w-24 rounded-full" />
        <Skeleton className="h-10 w-24 rounded-full" />
      </div>
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-100 w-full rounded-xl" />
    </div>
  );
}

function mapClientCases(items: ApiCaseListItem[]): ClientCaseHistoryMock[] {
  return items.map((item) => ({
    id: item.code ?? `CASE-${item.id}`,
    caseId: item.id,
    subject: mapApiSubjectToUi(item.subject) ?? "otro",
    status: mapApiStatusToUi(item.status) ?? "por_asignar",
    priority: mapApiPriorityToUi(item.priority) ?? "media",
    createdAt: null,
    updatedAt: null,
    lawyerName: [item.lawyer?.name, item.lawyer?.last_name].filter(Boolean).join(" ") || "Sin asignar",
    summary: item.description ?? "Sin descripción disponible.",
  }));
}

function toNumber(value: string | number) {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function getInvoiceDateValue(invoice: ApiInvoice) {
  return new Date(invoice.date).getTime();
}

function buildInvoiceSummary(invoices: ApiInvoice[]): ClientInvoiceSummary {
  const latestInvoice = invoices.reduce<ApiInvoice | null>((latest, invoice) => {
    if (!latest) return invoice;
    return getInvoiceDateValue(invoice) > getInvoiceDateValue(latest) ? invoice : latest;
  }, null);

  return {
    totalInvoices: invoices.length,
    totalBilled: invoices.reduce((total, invoice) => total + toNumber(invoice.total), 0),
    pendingInvoices: invoices.filter((invoice) => invoice.status === "Pendiente").length,
    latestInvoice,
  };
}

export function ClientDetailPage({ clientId }: ClientDetailPageProps) {
  const { data, isLoading, error } = useClientDetail(clientId);
  const clientIdNumber = Number(clientId);
  const clientFilter = Number.isNaN(clientIdNumber) ? undefined : clientIdNumber;
  const {
    data: clientCasesResponse,
    isLoading: clientCasesLoading,
    error: clientCasesError,
  } = useCasesList({
    client_id: clientFilter,
    per_page: 100,
  });
  const {
    data: clientInvoicesResponse,
    isLoading: clientInvoicesLoading,
    error: clientInvoicesError,
  } = useInvoicesList({
    client_id: clientFilter,
    per_page: 100,
  });

  if (isLoading || clientInvoicesLoading) {
    return <ClientDetailSkeleton />;
  }

  if (error || !data?.data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-start gap-4 py-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-petroleo/10">
            <UserRoundSearch className="h-6 w-6 text-petroleo" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-foreground">No se pudo cargar el cliente</h2>
            <p className="text-sm text-muted-foreground">
              Verifica la sesion o la disponibilidad del endpoint de detalle del cliente.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/admin/persons/clients">Volver a clientes</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const client = data.data;
  const baseMockData = buildClientDetailMock(client);
  const clientCases = mapClientCases(clientCasesResponse?.data ?? []);
  const clientInvoices = [...(clientInvoicesResponse?.data ?? [])].sort(
    (left, right) => getInvoiceDateValue(right) - getInvoiceDateValue(left),
  );
  const hasResolvedClientCases = !clientCasesLoading && !clientCasesError;
  const hasResolvedClientInvoices = !clientInvoicesError && !!clientInvoicesResponse;
  const invoiceSummary = hasResolvedClientInvoices ? buildInvoiceSummary(clientInvoices) : null;
  const notes = [
    hasResolvedClientCases ? "Casos obtenidos desde backend." : "Casos asociados aun en mock temporal.",
    hasResolvedClientInvoices ? "Facturas obtenidas desde backend." : "La consulta de facturas por cliente no estuvo disponible en este momento.",
    "Pagos y contexto complementario siguen en mock temporal.",
  ].join(" ");
  const mockData = {
    ...baseMockData,
    cases: hasResolvedClientCases ? clientCases : baseMockData.cases,
    notes,
  };

  return (
    <div className="space-y-2">
      <ClientProfileBanner
        client={client}
        mockData={mockData}
        invoiceSummary={invoiceSummary}
        invoiceUnavailable={!hasResolvedClientInvoices}
      />
      <ClientProfileTabs
        client={client}
        mockData={mockData}
        invoices={clientInvoices}
        invoiceSummary={invoiceSummary}
        invoiceUnavailable={!hasResolvedClientInvoices}
      />
    </div>
  );
}