"use client";

import Link from "next/link";
import { ArrowLeft, UserRoundSearch } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useClientDetail } from "@/shared/hooks/use-clients";
import { buildClientDetailMock } from "@/features/admin/clients/lib/client-detail-mocks";
import { getFullName } from "./client-directory-helpers";
import { ClientDetailOverview } from "./client-detail-overview";
import { ClientDetailHistory } from "./client-detail-history";

interface ClientDetailPageProps {
  clientId: string;
}

function ClientDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-8 w-80" />
        <Skeleton className="h-5 w-96" />
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 w-full rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-[420px] w-full rounded-xl" />
      <Skeleton className="h-[360px] w-full rounded-xl" />
    </div>
  );
}

export function ClientDetailPage({ clientId }: ClientDetailPageProps) {
  const { data, isLoading, error } = useClientDetail(clientId);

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
            <Link href="/admin/clients">Volver a clientes</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const client = data.data;
  const mockData = buildClientDetailMock(client);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <Button asChild variant="ghost" className="w-fit pl-0 text-muted-foreground hover:text-foreground">
            <Link href="/admin/clients">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver a clientes
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-petroleo">{getFullName(client)}</h1>
            <p className="text-sm text-muted-foreground">
              Detalle del cliente con resumen real desde clients.show e historicos mock hasta integrar pagos, suscripciones y casos por cliente.
            </p>
          </div>
        </div>
        <Badge variant="outline" className="w-fit">Ruta preparada para integracion backend</Badge>
      </div>

      <ClientDetailOverview client={client} mockData={mockData} />
      <ClientDetailHistory mockData={mockData} />
    </div>
  );
}