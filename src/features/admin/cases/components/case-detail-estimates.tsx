"use client";

import * as React from "react";
import Link from "next/link";
import { ClipboardList, ExternalLink, SendHorizonal } from "lucide-react";
import { toast } from "sonner";
import { handleFormSubmitError } from "@/shared/lib/forms";
import type { UseFormReturn } from "react-hook-form";
import type { EstimateFormValues } from "@/features/admin/estimates/components/estimate-form-schema";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { CreateEstimateDialog } from "@/features/admin/estimates/components/create-estimate-dialog";
import {
  useEstimatesList,
  useCreateEstimate,
} from "@/shared/hooks/use-estimates";
import { useApiLawyerOptions } from "@/shared/hooks/use-api-lawyer-options";
import { useClients } from "@/shared/hooks/use-clients";
import { useSubjectsList } from "@/shared/hooks/use-subjects";
import { useCasesList } from "@/shared/hooks/use-cases";
import type {
  ApiCaseDetail,
  ApiEstimate,
  CreateEstimateRequest,
} from "@/shared/lib/api/types";
import { formatBsCurrency } from "@/shared/lib/currency";

interface CaseDetailEstimatesProps {
  caseDetail: ApiCaseDetail;
}

const STATUS_MAP: Record<number, { label: "Pendiente" | "Rechazado" | "Aceptado"; variant: "default" | "secondary" | "outline" }> = {
  1: { label: "Pendiente", variant: "outline" },
  2: { label: "Rechazado", variant: "secondary" },
  3: { label: "Aceptado", variant: "default" },
};

export function CaseDetailEstimates({ caseDetail }: CaseDetailEstimatesProps) {
  const [createOpen, setCreateOpen] = React.useState(false);

  const { data: estimatesData, isLoading: estimatesLoading } = useEstimatesList();
  const createMutation = useCreateEstimate();
  const { lawyers: lawyerOptions } = useApiLawyerOptions();
  const { data: clientsData } = useClients();
  const { data: subjectsData } = useSubjectsList({ remove_pagination: 1 });
  const { data: casesData } = useCasesList({ per_page: 100 });

  const caseCode = caseDetail.code;

  // Filter estimates that belong to this case
  const estimates = React.useMemo(() => {
    const all = Array.isArray(estimatesData) ? estimatesData : estimatesData?.data ?? [];
    return all.filter(
      (e: ApiEstimate) =>
        (e.come_from_case === caseCode || e.belong_to_case === caseCode) && e.status !== 3,
    );
  }, [estimatesData, caseCode]);

  const lawyers = React.useMemo(
    () => lawyerOptions.map((l) => ({ id: l.id, name: l.name })),
    [lawyerOptions],
  );

  const clients = React.useMemo(() => {
    const raw = Array.isArray(clientsData) ? clientsData : clientsData?.data ?? [];
    const list = raw.map((c) => ({
      id: c.id,
      name: c.name ?? `${c.second_name ?? ""} ${c.last_name ?? ""}`.trim(),
    }));
    // Ensure the case's client is always in the list for the locked Select
    if (caseDetail.client) {
      const cId = String(caseDetail.client.id);
      if (!list.some((c) => String(c.id) === cId)) {
        const cl = caseDetail.client;
        list.unshift({
          id: cId,
          name: [cl.name, cl.second_name, cl.last_name, cl.second_last_name].filter(Boolean).join(" "),
        });
      }
    }
    return list;
  }, [clientsData, caseDetail.client]);

  const subjects = React.useMemo(() => {
    const raw = Array.isArray(subjectsData) ? subjectsData : subjectsData?.data ?? [];
    return raw.map((s: { id: number | string; name: string }) => ({ id: s.id, name: s.name }));
  }, [subjectsData]);

  const cases = React.useMemo(() => {
    const raw = Array.isArray(casesData) ? casesData : casesData?.data ?? [];
    const list = raw.filter((c) => c.code != null).map((c) => ({ id: c.id, code: c.code as string }));
    // Ensure the current case is always in the list for the locked Select
    if (caseDetail.code && !list.some((c) => c.id === caseDetail.id)) {
      list.unshift({ id: caseDetail.id, code: caseDetail.code });
    }
    return list;
  }, [casesData, caseDetail.id, caseDetail.code]);

  // Pre-fill defaults from the current case context
  const defaults = React.useMemo(() => {
    const subjectMatch = subjects.find(
      (s) => s.name.toLowerCase() === (caseDetail.subject ?? "").toLowerCase(),
    );
    return {
      lawyer_id: caseDetail.lawyer?.id ?? undefined,
      client_id: caseDetail.client?.id ?? undefined,
      subject_id: subjectMatch ? Number(subjectMatch.id) : undefined,
      come_from_case: caseDetail.id,
    };
  }, [caseDetail, subjects]);

  async function handleCreate(
    values: CreateEstimateRequest,
    form: UseFormReturn<EstimateFormValues>,
  ) {
    try {
      await createMutation.mutateAsync(values);
      toast.success("Presupuesto creado exitosamente");
      setCreateOpen(false);
    } catch (error) {
      handleFormSubmitError(error, form, {
        defaultMessage: "Error al crear el presupuesto",
      });
    }
  }

  return (
    <div className="h-full flex flex-col rounded-xl border border-border/50 bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border/50 px-4 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-petroleo/10 text-petroleo dark:bg-primary/15 dark:text-primary">
            <ClipboardList className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Servicios extra</p>
            <p className="text-xs text-muted-foreground">Cotizaciones pendientes por servicios adicionales</p>
          </div>
        </div>
        <Button
          size="sm"
          className="bg-petroleo hover:bg-petroleo/90"
          onClick={() => setCreateOpen(true)}
        >
          <SendHorizonal className="mr-1 h-3 w-3" />
          Enviar
        </Button>
      </div>

      <div className="flex-1 p-4 space-y-3">
        {estimatesLoading ? (
          <>
            <Skeleton className="h-14 w-full rounded-lg" />
            <Skeleton className="h-14 w-full rounded-lg" />
          </>
        ) : estimates.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border/50 bg-muted/20 px-4 py-8 text-center">
            <p className="text-sm font-medium text-foreground">
              No hay cotizaciones pendientes de servicios extra
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Cuando existan servicios adicionales, aparecerán aquí.
            </p>
          </div>
        ) : (
          estimates.map((estimate) => {
            const status = STATUS_MAP[estimate.status] ?? { label: "Desconocido", variant: "outline" as const };
            return (
              <div
                key={estimate.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-border/40 px-3 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-foreground font-mono">{estimate.code}</p>
                    <Badge variant={status.variant} className="text-xs">{status.label}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatBsCurrency(estimate.amount)} · {estimate.subject}
                  </p>
                </div>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/admin/finance/estimates/${estimate.id}`}>
                    Abrir
                    <ExternalLink className="ml-1 h-3 w-3" />
                  </Link>
                </Button>
              </div>
            );
          })
        )}
      </div>

      <CreateEstimateDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreate}
        isLoading={createMutation.isPending}
        lawyers={lawyers}
        clients={clients}
        subjects={subjects}
        cases={cases}
        defaults={defaults}
        lockedFields={{ client_id: true, come_from_case: true }}
        title="Enviar presupuesto"
        description="Cree y envíe una cotización de servicios adicionales vinculada a este caso principal."
        submitLabel="Enviar presupuesto"
      />
    </div>
  );
}
