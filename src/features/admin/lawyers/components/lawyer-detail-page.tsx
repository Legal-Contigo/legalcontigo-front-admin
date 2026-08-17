"use client";

import Link from "next/link";
import { UserRoundSearch } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useEstimatesList } from "@/shared/hooks/use-estimates";
import { useLawyerCaseHistory, useLawyerDetail } from "@/shared/hooks/use-lawyers";
import type { ApiEstimate } from "@/shared/lib/api/types";
import type { LawyerEstimateSummary } from "@/features/admin/lawyers/types/lawyer-detail";
import { LawyerProfileBanner } from "./lawyer-profile-banner";
import { LawyerProfileTabs } from "./lawyer-profile-tabs";

interface LawyerDetailPageProps {
  lawyerId: string;
}

function LawyerDetailSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-44 w-full rounded-2xl" />
      <div className="flex gap-3 pt-10">
        <Skeleton className="h-10 w-24 rounded-full" />
        <Skeleton className="h-10 w-24 rounded-full" />
        <Skeleton className="h-10 w-24 rounded-full" />
        <Skeleton className="h-10 w-24 rounded-full" />
      </div>
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-100 w-full rounded-xl" />
    </div>
  );
}

function toNumber(value: string | number) {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function getEstimateDateValue(estimate: ApiEstimate) {
  const dateStr = estimate.created_at || estimate.date;
  return dateStr ? new Date(dateStr).getTime() : 0;
}

function buildEstimateSummary(estimates: ApiEstimate[]): LawyerEstimateSummary {
  const latestEstimate = estimates.reduce<ApiEstimate | null>((latest, estimate) => {
    if (!latest) return estimate;
    return getEstimateDateValue(estimate) > getEstimateDateValue(latest) ? estimate : latest;
  }, null);

  return {
    totalEstimates: estimates.length,
    acceptedEstimates: estimates.filter((estimate) => estimate.status === 3).length,
    pendingEstimates: estimates.filter((estimate) => estimate.status !== 3).length,
    totalAmount: estimates.reduce((total, estimate) => total + toNumber(estimate.amount), 0),
    latestEstimate,
  };
}

export function LawyerDetailPage({ lawyerId }: LawyerDetailPageProps) {
  const { data, isLoading, error } = useLawyerDetail(lawyerId);
  const {
    data: casesResponse,
    isLoading: casesLoading,
    error: casesError,
  } = useLawyerCaseHistory(lawyerId);
  const lawyerIdNumber = Number(lawyerId);
  const {
    data: estimatesResponse,
    isLoading: estimatesLoading,
    error: estimatesError,
  } = useEstimatesList({
    lawyer_id: Number.isNaN(lawyerIdNumber) ? undefined : lawyerIdNumber,
    per_page: 100,
  });

  if (isLoading || casesLoading || estimatesLoading) {
    return <LawyerDetailSkeleton />;
  }

  if (error || !data?.data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-start gap-4 py-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-petroleo/10">
            <UserRoundSearch className="h-6 w-6 text-petroleo" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-foreground">No se pudo cargar el abogado</h2>
            <p className="text-sm text-muted-foreground">
              Verificá la sesión o la disponibilidad del endpoint de detalle del abogado.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/admin/persons/lawyers">Volver a abogados</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const lawyer = data.data;
  const cases = casesResponse?.data ?? [];
  const estimates = [...(estimatesResponse?.data ?? [])].sort(
    (left, right) => getEstimateDateValue(right) - getEstimateDateValue(left),
  );
  const casesUnavailable = Boolean(casesError);
  const estimatesUnavailable = Boolean(estimatesError);
  const estimateSummary = estimatesUnavailable ? null : buildEstimateSummary(estimates);

  return (
    <div className="space-y-2">
      <LawyerProfileBanner lawyer={lawyer} casesCount={cases.length} estimateSummary={estimateSummary} />
      <LawyerProfileTabs
        lawyer={lawyer}
        cases={cases}
        estimates={estimates}
        estimateSummary={estimateSummary}
        casesUnavailable={casesUnavailable}
        estimatesUnavailable={estimatesUnavailable}
      />
    </div>
  );
}