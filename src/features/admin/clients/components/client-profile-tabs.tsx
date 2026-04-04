"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import type { ApiClientDetail } from "@/shared/lib/api/types";
import type { ClientDetailMockBundle } from "@/features/admin/clients/types/client-detail";
import { ClientProfileOverviewTab } from "./client-profile-overview-tab";
import { ClientProfileCasesTab } from "./client-profile-cases-tab";
import { ClientProfilePaymentsTab } from "./client-profile-payments-tab";
import { ClientProfileSubscriptionsTab } from "./client-profile-subscriptions-tab";

interface ClientProfileTabsProps {
  client: ApiClientDetail;
  mockData: ClientDetailMockBundle;
}

export function ClientProfileTabs({ client, mockData }: ClientProfileTabsProps) {
  return (
    <Tabs defaultValue="overview" className="space-y-5">
      <TabsList variant="line" className="border-b border-border/60">
        <TabsTrigger
          value="overview"
          className="px-4 py-2.5 after:bg-petroleo dark:after:bg-primary data-[state=active]:text-petroleo dark:data-[state=active]:text-primary"
        >
          Resumen
        </TabsTrigger>
        <TabsTrigger
          value="cases"
          className="px-4 py-2.5 after:bg-petroleo dark:after:bg-primary data-[state=active]:text-petroleo dark:data-[state=active]:text-primary"
        >
          Casos ({mockData.cases.length})
        </TabsTrigger>
        <TabsTrigger
          value="payments"
          className="px-4 py-2.5 after:bg-petroleo dark:after:bg-primary data-[state=active]:text-petroleo dark:data-[state=active]:text-primary"
        >
          Pagos ({mockData.payments.length})
        </TabsTrigger>
        <TabsTrigger
          value="subscriptions"
          className="px-4 py-2.5 after:bg-petroleo dark:after:bg-primary data-[state=active]:text-petroleo dark:data-[state=active]:text-primary"
        >
          Suscripciones
        </TabsTrigger>
      </TabsList>

      <TabsContent value="overview">
        <ClientProfileOverviewTab client={client} mockData={mockData} />
      </TabsContent>
      <TabsContent value="cases">
        <ClientProfileCasesTab cases={mockData.cases} />
      </TabsContent>
      <TabsContent value="payments">
        <ClientProfilePaymentsTab payments={mockData.payments} />
      </TabsContent>
      <TabsContent value="subscriptions">
        <ClientProfileSubscriptionsTab subscriptions={mockData.subscriptionHistory} />
      </TabsContent>
    </Tabs>
  );
}
