"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import type { ApiEstimate, ApiLawyerCaseHistory, ApiLawyerDetail } from "@/shared/lib/api/types";
import type { LawyerEstimateSummary } from "@/features/admin/lawyers/types/lawyer-detail";
import { LawyerProfileCaseHistoryTab } from "./lawyer-profile-case-history-tab";
import { LawyerProfileEstimatesTab } from "./lawyer-profile-estimates-tab";
import { LawyerProfileOverviewTab } from "./lawyer-profile-overview-tab";

interface LawyerProfileTabsProps {
  lawyer: ApiLawyerDetail;
  cases: ApiLawyerCaseHistory[];
  estimates: ApiEstimate[];
  estimateSummary: LawyerEstimateSummary | null;
  casesUnavailable: boolean;
  estimatesUnavailable: boolean;
}

export function LawyerProfileTabs({
  lawyer,
  cases,
  estimates,
  estimateSummary,
  casesUnavailable,
  estimatesUnavailable,
}: LawyerProfileTabsProps) {
  return (
    <Tabs defaultValue="overview" className="space-y-5">
      <TabsList variant="line" className="border-b border-border/60">
        <TabsTrigger value="overview" className="px-4 py-2.5 after:bg-petroleo data-[state=active]:text-petroleo dark:after:bg-primary dark:data-[state=active]:text-primary">
          Resumen
        </TabsTrigger>
        <TabsTrigger value="cases" className="px-4 py-2.5 after:bg-petroleo data-[state=active]:text-petroleo dark:after:bg-primary dark:data-[state=active]:text-primary">
          Casos ({casesUnavailable ? "—" : cases.length})
        </TabsTrigger>
        <TabsTrigger value="estimates" className="px-4 py-2.5 after:bg-petroleo data-[state=active]:text-petroleo dark:after:bg-primary dark:data-[state=active]:text-primary">
          Presupuestos ({estimatesUnavailable ? "—" : estimates.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="overview">
        <LawyerProfileOverviewTab lawyer={lawyer} estimateSummary={estimateSummary} estimatesUnavailable={estimatesUnavailable} />
      </TabsContent>
      <TabsContent value="cases">
        <LawyerProfileCaseHistoryTab cases={cases} casesUnavailable={casesUnavailable} />
      </TabsContent>
      <TabsContent value="estimates">
        <LawyerProfileEstimatesTab estimates={estimates} estimatesUnavailable={estimatesUnavailable} />
      </TabsContent>
    </Tabs>
  );
}