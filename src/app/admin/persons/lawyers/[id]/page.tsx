import { LawyerDetailPage } from "@/features/admin/lawyers/components/lawyer-detail-page";

interface LawyerDetailRouteProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function LawyerDetailRoute({ params }: LawyerDetailRouteProps) {
  const { id } = await params;

  return <LawyerDetailPage lawyerId={id} />;
}