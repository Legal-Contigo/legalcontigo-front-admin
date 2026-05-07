"use client";

import Link from "next/link";
import { ArrowLeft, Briefcase, CreditCard, DollarSign, Receipt } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import type { ApiClientDetail } from "@/shared/lib/api/types";
import { formatBsCurrency } from "@/shared/lib/currency";
import type { ClientDetailMockBundle, ClientInvoiceSummary } from "@/features/admin/clients/types/client-detail";
import { getFullName, getInitials, getAvatarColor } from "./client-directory-helpers";

interface ClientProfileBannerProps {
  client: ApiClientDetail;
  mockData: ClientDetailMockBundle;
  invoiceSummary: ClientInvoiceSummary | null;
  invoiceUnavailable: boolean;
}

export function ClientProfileBanner({ client, mockData, invoiceSummary, invoiceUnavailable }: ClientProfileBannerProps) {
  const fullName = getFullName(client);
  const initials = getInitials(client);
  const color = getAvatarColor(fullName);
  const latestInvoiceLabel = invoiceUnavailable
    ? "facturas no disponibles"
    : invoiceSummary?.latestInvoice?.status ?? "sin facturas";
  const totalInvoicesLabel = invoiceUnavailable ? "—" : String(invoiceSummary?.totalInvoices ?? 0);
  const totalBilledLabel = invoiceUnavailable
    ? "—"
    : formatBsCurrency(invoiceSummary?.totalBilled ?? 0, { minimumFractionDigits: 0, maximumFractionDigits: 0 });

  return (
    <div className="space-y-0">
      {/* Back button */}
      <Button asChild variant="ghost" size="sm" className="mb-2 w-fit -ml-2 text-muted-foreground hover:text-foreground">
        <Link href="/admin/persons/clients">
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Volver a clientes
        </Link>
      </Button>

      {/* Cover banner */}
      <div className="relative">
        <div className="overflow-hidden rounded-2xl">
          <div className="h-36 sm:h-44 bg-linear-to-br from-petroleo via-petroleo/90 to-[#2C5E6E] dark:from-card dark:via-card dark:to-card/80">
            <div className="absolute inset-0">
              <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-gold/10" />
              <div className="absolute left-1/3 -bottom-8 h-32 w-32 rounded-full bg-gold/5" />
              <div className="absolute right-1/4 top-4 h-20 w-20 rounded-full bg-white/5" />
            </div>
          </div>
        </div>

        {/* Avatar overlap — outside overflow-hidden so it doesn't get clipped */}
        <div className="absolute -bottom-12 left-6 sm:left-8 z-10">
          <div
            className="h-24 w-24 rounded-full flex items-center justify-center text-3xl font-bold ring-4 ring-background shadow-xl"
            style={{ backgroundColor: color.bg, color: color.text }}
          >
            {initials}
          </div>
        </div>
      </div>

      {/* Profile info row */}
      <div className="pt-14 px-2 pb-4 sm:pt-14 sm:px-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{fullName}</h1>
            <p className="text-sm text-muted-foreground">{client.email}</p>
          </div>
          <Badge variant="outline" className="w-fit capitalize">
            {latestInvoiceLabel}
          </Badge>
        </div>

        {/* Stats row */}
        <div className="mt-4 flex flex-wrap gap-4">
          <StatPill icon={<Briefcase className="h-3.5 w-3.5" />} label="Casos" value={String(mockData.cases.length)} />
          <StatPill icon={<CreditCard className="h-3.5 w-3.5" />} label="Pagos" value={String(mockData.payments.length)} />
          <StatPill
            icon={<Receipt className="h-3.5 w-3.5" />}
            label="Facturas"
            value={totalInvoicesLabel}
          />
          <StatPill icon={<DollarSign className="h-3.5 w-3.5" />} label="Facturado" value={totalBilledLabel} />
        </div>
      </div>
    </div>
  );
}

function StatPill({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-border/60 bg-card px-3 py-1.5 shadow-sm">
      <span className="text-muted-foreground">{icon}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-semibold text-foreground">{value}</span>
    </div>
  );
}
