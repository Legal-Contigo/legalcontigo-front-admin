import { InvoiceDetailPage } from "@/features/admin/finance/invoices/components/invoice-detail-page";

interface ClientInvoiceDetailPageProps {
  invoiceId: string;
}

export function ClientInvoiceDetailPage({ invoiceId }: ClientInvoiceDetailPageProps) {
  return (
    <InvoiceDetailPage
      invoiceId={invoiceId}
      backHref="/client/billing"
      allowPayments={false}
      showFinancialBreakdown={false}
    />
  );
}