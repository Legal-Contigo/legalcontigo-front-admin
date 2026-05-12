import { ClientEstimateDetailPage } from "@/features/client/billing/components";

interface ClientEstimateDetailRouteProps {
  params: Promise<{ id: string }>;
}

export default async function ClientEstimateDetailRoute({ params }: ClientEstimateDetailRouteProps) {
  const { id } = await params;

  return <ClientEstimateDetailPage estimateId={id} />;
}