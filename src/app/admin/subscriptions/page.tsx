"use client";

import * as React from "react";
import { Receipt, History } from "lucide-react";

import { GenericDataTable } from "@/shared/components/generic-data-table";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { getSubscriptionColumns } from "@/features/admin/subscriptions/components/subscriptions-table";
import { getSubscriptionHistoryColumns } from "@/features/admin/subscriptions/components/subscription-history-table";
import {
  useSubscriptions,
  useSubscriptionHistory,
} from "@/shared/hooks/use-subscriptions";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs";

export default function AdminSubscriptionsPage() {
  const [subPage, setSubPage] = React.useState(1);
  const [histPage, setHistPage] = React.useState(1);
  const [subscriptionsSearch, setSubscriptionsSearch] = React.useState("");
  const [historySearch, setHistorySearch] = React.useState("");
  const debouncedSubscriptionsSearch = useDebouncedValue(subscriptionsSearch, 300);
  const debouncedHistorySearch = useDebouncedValue(historySearch, 300);

  const { data: subsData, isLoading: subsLoading } = useSubscriptions({
    page: subPage,
    per_page: 15,
    search: debouncedSubscriptionsSearch.trim() || undefined,
  });
  const { data: histData, isLoading: histLoading } = useSubscriptionHistory({
    page: histPage,
    per_page: 15,
    search: debouncedHistorySearch.trim() || undefined,
  });

  const subscriptions = subsData?.data ?? [];
  const subsPageCount = subsData?.last_page ?? 1;
  const subsTotal = subsData?.total ?? 0;

  const history = histData?.data ?? [];
  const histPageCount = histData?.last_page ?? 1;
  const histTotal = histData?.total ?? 0;

  const subscriptionColumns = React.useMemo(() => getSubscriptionColumns(), []);
  const historyColumns = React.useMemo(
    () => getSubscriptionHistoryColumns(),
    [],
  );

  React.useEffect(() => {
    setSubPage(1);
  }, [subscriptionsSearch]);

  React.useEffect(() => {
    setHistPage(1);
  }, [historySearch]);

  const activeCount = subscriptions.filter((s) => {
    const st = s.status;
    return st === 1 || st === "1" ||
      (typeof st === "string" && (st.toLowerCase() === "active" || st.toLowerCase() === "activa"));
  }).length;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-petroleo/10">
          <Receipt className="h-4 w-4 sm:h-5 sm:w-5 text-petroleo" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
            Suscripciones
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">
            Suscripciones activas e historial
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Suscripciones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{subsTotal}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Activas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {activeCount}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Registros Historial
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-muted-foreground">
              {histTotal}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="subscriptions" className="space-y-4">
        <TabsList>
          <TabsTrigger value="subscriptions" className="gap-2">
            <Receipt className="h-4 w-4" />
            Suscripciones
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2">
            <History className="h-4 w-4" />
            Historial
          </TabsTrigger>
        </TabsList>

        <TabsContent value="subscriptions">
          <GenericDataTable
            columns={subscriptionColumns}
            data={subscriptions}
            isLoading={subsLoading}
            searchPlaceholder="Buscar suscripción..."
            searchValue={subscriptionsSearch}
            onSearchChange={setSubscriptionsSearch}
            pageCount={subsPageCount}
            currentPage={subPage}
            onPageChange={setSubPage}
          />
        </TabsContent>

        <TabsContent value="history">
          <GenericDataTable
            columns={historyColumns}
            data={history}
            isLoading={histLoading}
            searchPlaceholder="Buscar en historial..."
            searchValue={historySearch}
            onSearchChange={setHistorySearch}
            pageCount={histPageCount}
            currentPage={histPage}
            onPageChange={setHistPage}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
