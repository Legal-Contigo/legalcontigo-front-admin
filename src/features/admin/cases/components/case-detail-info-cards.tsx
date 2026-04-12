"use client";

import Link from "next/link";
import { Mail, Phone, UserRound, FileText } from "lucide-react";
import type { ApiCaseDetail } from "@/shared/lib/api/types";
import { getCaseClientFullName } from "@/features/admin/cases/lib/case-api-mappers";

interface CaseDetailInfoCardsProps {
  caseDetail: ApiCaseDetail;
  displayedDescription: string | null;
}

export function CaseDetailInfoCards({ caseDetail, displayedDescription }: CaseDetailInfoCardsProps) {
  const clientName = getCaseClientFullName(caseDetail);
  const clientId = caseDetail.client?.id;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {/* Client card */}
      <Link
        href={clientId ? `/admin/persons/clients/${clientId}` : "#"}
        className="group rounded-xl border border-border/50 bg-card p-4 shadow-sm transition-all hover:shadow-md hover:border-petroleo/30 hover:-translate-y-0.5"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-petroleo/10 text-petroleo dark:bg-primary/15 dark:text-primary">
            <UserRound className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Cliente</p>
            <p className="mt-0.5 font-semibold text-foreground truncate group-hover:text-petroleo dark:group-hover:text-primary transition-colors">{clientName || "Sin nombre"}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">CI: {caseDetail.client?.identification ?? "—"}</p>
          </div>
        </div>
      </Link>

      {/* Contact card */}
      <div className="rounded-xl border border-border/50 bg-card p-4 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-info/10 text-info">
            <Mail className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Contacto</p>
            <p className="mt-0.5 text-sm font-medium text-foreground truncate">{caseDetail.client?.email ?? "Sin email"}</p>
            <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
              <Phone className="h-3 w-3" />
              {caseDetail.client?.phone ?? "Sin teléfono"}
            </div>
          </div>
        </div>
      </div>

      {/* Description card */}
      <div className="rounded-xl border border-border/50 bg-card p-4 shadow-sm sm:col-span-2 lg:col-span-1">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-warning/10 text-warning">
            <FileText className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Descripción</p>
            <p className="mt-0.5 text-sm text-muted-foreground line-clamp-3">{displayedDescription ?? "Sin descripción"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
