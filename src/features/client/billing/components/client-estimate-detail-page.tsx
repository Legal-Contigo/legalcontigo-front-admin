import { EstimateDetailPage } from "@/features/admin/estimates/components/estimate-detail-page";

interface ClientEstimateDetailPageProps {
  estimateId: string;
}

export function ClientEstimateDetailPage({ estimateId }: ClientEstimateDetailPageProps) {
  return (
    <EstimateDetailPage
      estimateId={estimateId}
      backHref="/client/billing"
      caseHrefBase="/client/cases"
      allowDecisionActions
      showItemBreakdown={false}
    />
  );
}