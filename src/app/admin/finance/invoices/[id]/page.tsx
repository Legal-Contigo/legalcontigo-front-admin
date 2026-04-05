import { InvoiceDetailPage } from "@/features/admin/finance/invoices/components/invoice-detail-page";

interface InvoiceDetailRouteProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function InvoiceDetailRoute({ params }: InvoiceDetailRouteProps) {
  const { id } = await params;

  return <InvoiceDetailPage invoiceId={id} />;
}
