import { EstimateDetailPage } from "@/features/admin/estimates/components/estimate-detail-page";

interface LawyerEstimateDetailPageProps {
  estimateId: string;
}

export function LawyerEstimateDetailPage({ estimateId }: LawyerEstimateDetailPageProps) {
  return (
    <EstimateDetailPage
      estimateId={estimateId}
      backHref="/lawyer/estimates"
      caseHrefBase="/lawyer/cases"
    />
  );
}