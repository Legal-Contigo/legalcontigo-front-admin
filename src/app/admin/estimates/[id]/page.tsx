import { redirect } from "next/navigation";

interface EstimateDetailRouteProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EstimateDetailRoute({ params }: EstimateDetailRouteProps) {
  const { id } = await params;

  redirect(`/admin/finance/estimates/${id}`);
}
