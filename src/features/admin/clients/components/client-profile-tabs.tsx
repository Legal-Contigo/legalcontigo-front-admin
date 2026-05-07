"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import type { ApiInvoice, ApiClientDetail } from "@/shared/lib/api/types";
import type { ApiClientDetail } from "@/shared/lib/api/types";
import type { ClientDetailMockBundle, ClientInvoiceSummary } from "@/features/admin/clients/types/client-detail";
import { ClientProfileOverviewTab } from "./client-profile-overview-tab";
import { ClientProfileCasesTab } from "./client-profile-cases-tab";
import { ClientProfilePaymentsTab } from "./client-profile-payments-tab";
import { ClientProfileInvoicesTab } from "./client-profile-invoices-tab";

interface ClientProfileTabsProps {
  client: ApiClientDetail;
  mockData: ClientDetailMockBundle;
  invoices: ApiInvoice[];
  invoiceSummary: ClientInvoiceSummary | null;
  invoiceUnavailable: boolean;
}

export function ClientProfileTabs({ client, mockData, invoices, invoiceSummary, invoiceUnavailable }: ClientProfileTabsProps) {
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
          value="invoices"
          className="px-4 py-2.5 after:bg-petroleo dark:after:bg-primary data-[state=active]:text-petroleo dark:data-[state=active]:text-primary"
        >
          Facturas {invoiceUnavailable ? "" : `(${invoices.length})`}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="overview">
        <ClientProfileOverviewTab
          client={client}
          mockData={mockData}
          invoiceSummary={invoiceSummary}
          invoiceUnavailable={invoiceUnavailable}
        />
      </TabsContent>
      <TabsContent value="cases">
        <ClientProfileCasesTab cases={mockData.cases} />
      </TabsContent>
      <TabsContent value="payments">
        <ClientProfilePaymentsTab payments={mockData.payments} />
      </TabsContent>
      <TabsContent value="invoices">
        <ClientProfileInvoicesTab invoices={invoices} invoiceUnavailable={invoiceUnavailable} />
      </TabsContent>
    </Tabs>
  );
}
