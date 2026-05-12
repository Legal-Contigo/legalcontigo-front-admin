import { LawyerEstimateDetailPage } from "@/features/lawyer/estimates/components";

interface LawyerEstimateDetailRouteProps {
  params: Promise<{ id: string }>;
}

export default async function LawyerEstimateDetailRoute({ params }: LawyerEstimateDetailRouteProps) {
  const { id } = await params;

  return <LawyerEstimateDetailPage estimateId={id} />;
}