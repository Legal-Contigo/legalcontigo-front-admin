"use client";

import Link from "next/link";
import { GitBranch, ExternalLink } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import type { ApiCaseDetail } from "@/shared/lib/api/types";

interface CaseDetailRelationsProps {
  caseDetail: ApiCaseDetail;
  parentCase?: { id: number; code: string | null } | null;
}

export function CaseDetailRelations({ caseDetail, parentCase }: CaseDetailRelationsProps) {
  const resolvedParentCase = parentCase ?? (caseDetail.parent_id || caseDetail.parent
    ? {
        id: caseDetail.parent_id ?? caseDetail.parent?.id ?? 0,
        code: caseDetail.parent?.code ?? null,
      }
    : null);
  const parentCaseId = resolvedParentCase?.id ?? null;
  const hasParent = !!parentCaseId;
  const subCases = caseDetail.sub_cases ?? [];
  const hasChildren = subCases.length > 0;
  const title = hasParent && hasChildren
    ? "Caso principal y subcasos"
    : hasParent
      ? "Caso principal"
      : "Subcasos";
  const description = hasParent && hasChildren
    ? "Vínculos jerárquicos registrados para este caso."
    : hasParent
      ? "Este subcaso depende de un caso principal, pero aún no tiene subcasos."
      : hasChildren
        ? "Derivaciones registradas desde este caso principal."
        : "No hay subcasos registrados para este caso.";

  return (
    <div className="h-full flex flex-col rounded-xl border border-border/50 bg-card shadow-sm">
      <div className="flex items-center gap-3 border-b border-border/50 px-4 py-3.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-petroleo/10 text-petroleo dark:bg-primary/15 dark:text-primary">
          <GitBranch className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>

      <div className="flex-1 p-4 space-y-3">
        {hasParent && (
          <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/30 px-3 py-2.5">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Caso principal</p>
              <p className="text-sm font-semibold text-foreground">{resolvedParentCase?.code ?? `CASE-${parentCaseId}`}</p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href={`/admin/cases/${parentCaseId}`}>
                Abrir principal
                <ExternalLink className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </div>
        )}

        {hasChildren ? subCases.map((subCase, index) => (
          <div key={subCase.id} className="flex items-center justify-between gap-3 rounded-lg border border-border/40 px-3 py-2.5">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Sub caso {index + 1}</p>
              <p className="text-sm font-semibold text-foreground">{subCase.code ?? `SUB-${subCase.id}`}</p>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link href={`/admin/cases/sub-cases/${subCase.id}`}>
                Abrir
                <ExternalLink className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </div>
        )) : (
          <div className="rounded-lg border border-dashed border-border/50 bg-muted/20 px-4 py-8 text-center">
            <p className="text-sm font-medium text-foreground">No hay subcasos registrados</p>
            <p className="mt-1 text-xs text-muted-foreground">Cuando se generen derivaciones, aparecerán aquí.</p>
          </div>
        )}
      </div>
    </div>
  );
}
