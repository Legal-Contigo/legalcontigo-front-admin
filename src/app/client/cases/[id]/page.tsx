import { ClientCaseDetailPage } from "@/features/client/cases/components";

interface ClientCaseDetailRouteProps {
  params: Promise<{ id: string }>;
}

export default async function ClientCaseDetailRoute({ params }: ClientCaseDetailRouteProps) {
  const { id } = await params;

  return <ClientCaseDetailPage caseId={id} />;
}