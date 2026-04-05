import { EstimateDetailPage } from "@/features/admin/estimates/components/estimate-detail-page";

interface EstimateDetailRouteProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EstimateDetailRoute({ params }: EstimateDetailRouteProps) {
  const { id } = await params;

  return <EstimateDetailPage estimateId={id} />;
}
