"use client";

import Link from "next/link";
import { GitBranch, ExternalLink } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import type { ApiCaseDetail } from "@/shared/lib/api/types";

interface CaseDetailRelationsProps {
  caseDetail: ApiCaseDetail;
}

export function CaseDetailRelations({ caseDetail }: CaseDetailRelationsProps) {
  const hasParent = !!caseDetail.parent;
  const hasChildren = (caseDetail.sub_cases?.length ?? 0) > 0;
  const title = hasParent && !hasChildren
    ? "Caso principal"
    : hasChildren && !hasParent
      ? "Sub casos"
      : "Caso principal y sub casos";
  const description = hasParent && !hasChildren
    ? "Este sub caso depende de un caso principal."
    : hasChildren && !hasParent
      ? "Derivaciones registradas desde este caso principal."
      : "Vínculos jerárquicos registrados para este caso.";

  if (!hasParent && !hasChildren) return null;

  return (
    <div className="rounded-xl border border-border/50 bg-card shadow-sm">
      <div className="flex items-center gap-3 border-b border-border/50 px-4 py-3.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-petroleo/10 text-petroleo dark:bg-primary/15 dark:text-primary">
          <GitBranch className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {hasParent && (
          <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/30 px-3 py-2.5">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Caso principal</p>
              <p className="text-sm font-semibold text-foreground">{caseDetail.parent!.code ?? `CASE-${caseDetail.parent!.id}`}</p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href={`/admin/cases/${caseDetail.parent!.id}`}>
                Abrir principal
                <ExternalLink className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </div>
        )}

        {hasChildren && caseDetail.sub_cases?.map((subCase, index) => (
          <div key={subCase.id} className="flex items-center justify-between gap-3 rounded-lg border border-border/40 px-3 py-2.5">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Sub caso {index + 1}</p>
              <p className="text-sm font-semibold text-foreground">{subCase.code ?? `SUB-${subCase.id}`}</p>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link href={`/admin/cases/${subCase.id}`}>
                Abrir
                <ExternalLink className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
