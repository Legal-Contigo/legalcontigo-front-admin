"use client";

import Link from "next/link";
import { UserRoundSearch } from "lucide-react";
import { buildClientDetailMock } from "@/features/admin/clients/lib/client-detail-mocks";
import { mapApiPriorityToUi, mapApiStatusToUi, mapApiSubjectToUi } from "@/features/admin/cases/lib/case-api-mappers";
import type { ClientCaseHistoryMock } from "@/features/admin/clients/types/client-detail";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useCasesList } from "@/shared/hooks/use-cases";
import { useClientDetail } from "@/shared/hooks/use-clients";
import type { ApiCaseListItem } from "@/shared/lib/api/types";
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

export function ClientDetailPage({ clientId }: ClientDetailPageProps) {
  const { data, isLoading, error } = useClientDetail(clientId);
  const clientIdNumber = Number(clientId);
  const {
    data: clientCasesResponse,
    isLoading: clientCasesLoading,
    error: clientCasesError,
  } = useCasesList({
    client_id: Number.isNaN(clientIdNumber) ? undefined : clientIdNumber,
    per_page: 100,
  });

  if (isLoading) {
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
  const hasResolvedClientCases = !clientCasesLoading && !clientCasesError;
  const mockData = {
    ...baseMockData,
    cases: hasResolvedClientCases ? clientCases : baseMockData.cases,
    notes: hasResolvedClientCases
      ? "Casos obtenidos desde backend. Pagos, suscripciones y contexto complementario siguen en mock temporal."
      : baseMockData.notes,
  };

  return (
    <div className="space-y-2">
      <ClientProfileBanner client={client} mockData={mockData} />
      <ClientProfileTabs client={client} mockData={mockData} />
    </div>
  );
}