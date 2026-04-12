import { ClientDetailPage } from "@/features/admin/clients/components/client-detail-page";

interface ClientDetailRouteProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ClientDetailRoute({ params }: ClientDetailRouteProps) {
  const { id } = await params;

  return <ClientDetailPage clientId={id} />;
}