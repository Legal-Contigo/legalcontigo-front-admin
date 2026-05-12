import { ClientInvoiceDetailPage } from "@/features/client/billing/components";

interface ClientInvoiceDetailRouteProps {
  params: Promise<{ id: string }>;
}

export default async function ClientInvoiceDetailRoute({ params }: ClientInvoiceDetailRouteProps) {
  const { id } = await params;

  return <ClientInvoiceDetailPage invoiceId={id} />;
}