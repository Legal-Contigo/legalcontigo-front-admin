"use client";

import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { PriorityBadge, StatusBadge, SubjectBadge } from "@/features/shared/components";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import type { ApiCaseDetail } from "@/shared/lib/api/types";
import type { CaseStatus, CaseSubject, Priority } from "@/shared/lib/types";

interface CaseDetailHeaderProps {
  caseDetail: ApiCaseDetail;
  parentCase?: { id: number; code: string | null } | null;
  statusBadge: CaseStatus | null;
  displayedStatus: string | null;
  displayedPriority: Priority | null;
  subjectBadge: CaseSubject | null;
  displayedSubjectName: string | null;
  actions?: React.ReactNode;
}

export function CaseDetailHeader({
  caseDetail,
  parentCase,
  statusBadge,
  displayedStatus,
  displayedPriority,
  subjectBadge,
  displayedSubjectName,
  actions,
}: CaseDetailHeaderProps) {
  const code = caseDetail.code ?? `CASE-${caseDetail.id}`;
  const resolvedParentCase = parentCase ?? (caseDetail.parent_id || caseDetail.parent
    ? {
        id: caseDetail.parent_id ?? caseDetail.parent?.id ?? 0,
        code: caseDetail.parent?.code ?? null,
      }
    : null);
  const parentCaseId = resolvedParentCase?.id ?? null;
  const hasParentCase = !!parentCaseId;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-petroleo via-petroleo/95 to-petroleo/80 px-6 py-6 shadow-lg dark:from-card dark:via-card dark:to-card/90">
      {/* Decorative circles */}
      <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-gold/10" />
      <div className="absolute -left-4 -bottom-4 h-24 w-24 rounded-full bg-gold/5" />

      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3">
          <Button asChild variant="ghost" size="sm" className="w-fit -ml-2 text-white/70 hover:text-white hover:bg-white/10 dark:text-muted-foreground dark:hover:text-foreground dark:hover:bg-muted">
            <Link href="/admin/cases">
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              Volver a casos
            </Link>
          </Button>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-white dark:text-foreground">{code}</h1>
            <div className="flex flex-wrap items-center gap-2">
              {statusBadge ? <StatusBadge status={statusBadge} /> : <Badge variant="outline" className="border-white/30 text-white dark:border-border dark:text-foreground">{displayedStatus ?? "Sin estado"}</Badge>}
              {displayedPriority ? <PriorityBadge priority={displayedPriority} /> : null}
              {subjectBadge ? <SubjectBadge subject={subjectBadge} /> : <Badge variant="outline" className="border-white/30 text-white dark:border-border dark:text-foreground">{displayedSubjectName ?? "Sin materia"}</Badge>}
            </div>
          </div>
        </div>

        {actions || hasParentCase ? (
          <div className="flex w-full flex-col gap-3 lg:w-auto lg:max-w-sm lg:items-end lg:self-center">
            {actions}

            {hasParentCase ? (
              <Button asChild variant="secondary" size="sm" className="w-fit">
                <Link href={`/admin/cases/${parentCaseId}`}>
                  Ir al caso padre
                  <ExternalLink className="ml-1 h-3.5 w-3.5" />
                </Link>
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
