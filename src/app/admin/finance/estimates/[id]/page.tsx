import { EstimateDetailPage } from "@/features/admin/estimates/components/estimate-detail-page";

interface FinanceEstimateDetailRouteProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function FinanceEstimateDetailRoute({ params }: FinanceEstimateDetailRouteProps) {
  const { id } = await params;

  return <EstimateDetailPage estimateId={id} />;
}