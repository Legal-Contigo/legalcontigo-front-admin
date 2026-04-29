"use client";

import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { PriorityBadge, StatusBadge } from "@/features/shared/components";
import type { ClientDetailMockBundle, ClientPaymentMock, ClientSubscriptionSnapshotMock } from "@/features/admin/clients/types/client-detail";

interface ClientDetailHistoryProps {
  mockData: ClientDetailMockBundle;
}

function formatDate(value: string | null) {
  if (!value) return "No disponible";
  return new Date(value).toLocaleDateString("es-VE", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("es-VE", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function PaymentStatusBadge({ status }: { status: ClientPaymentMock["status"] }) {
  const variant = status === "paid" ? "default" : "outline";
  const label = status === "paid" ? "Pagado" : status === "pending" ? "Pendiente" : "Reembolsado";

  return <Badge variant={variant}>{label}</Badge>;
}

function SubscriptionStatusBadge({ status }: { status: ClientSubscriptionSnapshotMock["status"] }) {
  return (
    <Badge variant="outline" className="capitalize">
      {status}
    </Badge>
  );
}

export function ClientDetailHistory({ mockData }: ClientDetailHistoryProps) {
  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Historico del cliente</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Pagos, casos y suscripciones con mock data temporal mientras se integran los endpoints filtrados por cliente.
          </p>
        </div>
        <Badge variant="outline">Mock data</Badge>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="payments" className="space-y-4">
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="payments">Pagos</TabsTrigger>
            <TabsTrigger value="cases">Casos</TabsTrigger>
            <TabsTrigger value="subscriptions">Suscripciones</TabsTrigger>
          </TabsList>

          <TabsContent value="payments" className="space-y-3">
            {mockData.payments.map((payment) => (
              <div key={payment.id} className="rounded-xl border border-border/50 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <p className="font-semibold text-foreground">{payment.concept}</p>
                    <p className="text-sm text-muted-foreground">
                      {payment.method} · Factura {payment.invoiceId}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <PaymentStatusBadge status={payment.status} />
                    <Badge className="bg-petroleo/10 text-petroleo border-petroleo/20">
                      {formatCurrency(payment.amount)}
                    </Badge>
                  </div>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">Fecha: {formatDate(payment.paidAt)}</p>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="cases" className="space-y-3">
            {mockData.cases.map((item) => (
              <div key={item.id} className="rounded-xl border border-border/50 p-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-foreground">{item.id}</p>
                      <Badge variant="outline" className="capitalize">{item.subject}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{item.summary}</p>
                    <p className="text-sm text-muted-foreground">Asignado a {item.lawyerName}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={item.status} />
                    <PriorityBadge priority={item.priority} />
                  </div>
                </div>
                <div className="mt-3 flex flex-col gap-1 text-sm text-muted-foreground sm:flex-row sm:gap-6">
                  <span>Creado: {formatDate(item.createdAt)}</span>
                  <span>Actualizado: {formatDate(item.updatedAt)}</span>
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="subscriptions" className="space-y-3">
            {mockData.subscriptionHistory.map((item) => (
              <div key={item.id} className="rounded-xl border border-border/50 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <p className="font-semibold text-foreground">{item.planName}</p>
                    <p className="text-sm text-muted-foreground capitalize">
                      {item.changeType ?? "sin cambio registrado"} · {item.billingCycle}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Factura {item.invoiceId ?? "sin factura"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <SubscriptionStatusBadge status={item.status} />
                    <Badge className="bg-petroleo/10 text-petroleo border-petroleo/20">
                      {formatCurrency(item.amount)}
                    </Badge>
                  </div>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                  Vigencia: {formatDate(item.startDate)} al {formatDate(item.endDate)}
                </p>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}