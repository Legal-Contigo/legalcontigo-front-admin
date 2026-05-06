"use client";

import Link from "next/link";
import { ArrowLeft, ExternalLink, FileText, Mail, Phone, Scale, UserRound } from "lucide-react";
import { PriorityBadge, StatusBadge, SubjectBadge } from "@/features/shared/components";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { CaseDetailProgress } from "@/features/admin/cases/components/case-detail-progress";
import { CaseDetailTimeline } from "@/features/admin/cases/components/case-detail-timeline";
import {
    mapApiPriorityToUi,
    mapApiStatusToUi,
    mapApiSubjectToUi,
} from "@/features/admin/cases/lib/case-api-mappers";
import { mapSubCaseTimelineToFeedItems, useSubCaseApiDetail } from "@/shared/hooks/use-cases";

interface AdminSubCaseDetailPageProps {
    subCaseId: string;
}

export function AdminSubCaseDetailPage({ subCaseId }: AdminSubCaseDetailPageProps) {
    const { data, isLoading, error } = useSubCaseApiDetail(subCaseId);

    const subCase = data?.data;
    const clientName = [
        subCase?.client?.name,
        subCase?.client?.second_name,
        subCase?.client?.last_name,
        subCase?.client?.second_last_name,
    ]
        .filter(Boolean)
        .join(" ");
    const statusBadge = mapApiStatusToUi(subCase?.status ?? null);
    const priorityBadge = mapApiPriorityToUi(subCase?.priority ?? null);
    const subjectBadge = mapApiSubjectToUi(subCase?.subject ?? null);
    const timeline = mapSubCaseTimelineToFeedItems(subCase?.timeline ?? []);

    if (isLoading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-32 w-full rounded-2xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
                <div className="grid gap-4 sm:grid-cols-3">
                    <Skeleton className="h-24 rounded-xl" />
                    <Skeleton className="h-24 rounded-xl" />
                    <Skeleton className="h-24 rounded-xl" />
                </div>
            </div>
        );
    }

    if (error || !subCase) {
        return (
            <Card>
                <CardContent className="py-10">
                    <p className="text-sm text-muted-foreground">No se pudo cargar el detalle del sub-caso.</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-5">
            <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-petroleo via-petroleo/95 to-petroleo/80 px-6 py-6 shadow-lg dark:from-card dark:via-card dark:to-card/90">
                <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-gold/10" />
                <div className="absolute -left-4 -bottom-4 h-24 w-24 rounded-full bg-gold/5" />

                <div className="relative flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="space-y-3">
                        <Button asChild variant="ghost" size="sm" className="w-fit -ml-2 text-white/70 hover:text-white hover:bg-white/10 dark:text-muted-foreground dark:hover:text-foreground dark:hover:bg-muted">
                            <Link href="/admin/cases/sub-cases">
                                <ArrowLeft className="mr-1.5 h-4 w-4" />
                                Volver a sub-casos
                            </Link>
                        </Button>

                        <div className="space-y-2">
                            <h1 className="text-3xl font-bold tracking-tight text-white dark:text-foreground">
                                {subCase.code ?? `SUB-${subCase.id}`}
                            </h1>
                            <div className="flex flex-wrap items-center gap-2">
                                {statusBadge ? <StatusBadge status={statusBadge} /> : <Badge variant="outline" className="border-white/30 text-white dark:border-border dark:text-foreground">{subCase.status ?? "Sin estado"}</Badge>}
                                {priorityBadge ? <PriorityBadge priority={priorityBadge} /> : null}
                                {subjectBadge ? <SubjectBadge subject={subjectBadge} /> : <Badge variant="outline" className="border-white/30 text-white dark:border-border dark:text-foreground">{subCase.subject ?? "Sin materia"}</Badge>}
                            </div>
                        </div>
                    </div>

                    {subCase.parent ? (
                        <div className="flex w-full flex-col gap-3 lg:w-auto lg:max-w-sm lg:items-end lg:self-center">
                            <Button asChild variant="secondary" size="sm" className="w-fit">
                                <Link href={`/admin/cases/${subCase.parent.id}`}>
                                    Ir al caso principal
                                    <ExternalLink className="ml-1 h-3.5 w-3.5" />
                                </Link>
                            </Button>
                        </div>
                    ) : null}
                </div>
            </div>

            <CaseDetailProgress displayedStatus={subCase.status} />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Link
                    href={subCase.client?.id ? `/admin/persons/clients/${subCase.client.id}` : "#"}
                    className="group rounded-xl border border-border/50 bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-petroleo/30 hover:shadow-md"
                >
                    <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-petroleo/10 text-petroleo dark:bg-primary/15 dark:text-primary">
                            <UserRound className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Cliente</p>
                            <p className="mt-0.5 truncate font-semibold text-foreground transition-colors group-hover:text-petroleo dark:group-hover:text-primary">
                                {clientName || "Sin nombre"}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground">CI: {subCase.client?.identification ?? "—"}</p>
                        </div>
                    </div>
                </Link>

                <div className="rounded-xl border border-border/50 bg-card p-4 shadow-sm">
                    <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-info/10 text-info">
                            <Mail className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Contacto</p>
                            <p className="mt-0.5 truncate text-sm font-medium text-foreground">{subCase.client?.email ?? "Sin email"}</p>
                            <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                                <Phone className="h-3 w-3" />
                                {subCase.client?.phone ?? "Sin teléfono"}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-border/50 bg-card p-4 shadow-sm">
                    <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-warning/10 text-warning">
                            <Scale className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Caso principal</p>
                            <p className="mt-0.5 truncate text-sm font-medium text-foreground">
                                {subCase.parent?.code ?? "No vinculado"}
                            </p>
                            {subCase.parent ? (
                                <Button asChild variant="link" size="sm" className="mt-1 h-auto px-0 text-petroleo dark:text-primary">
                                    <Link href={`/admin/cases/${subCase.parent.id}`}>
                                        Abrir principal
                                        <ExternalLink className="ml-1 h-3 w-3" />
                                    </Link>
                                </Button>
                            ) : null}
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-border/50 bg-card p-4 shadow-sm">
                    <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-success/10 text-success">
                            <UserRound className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Abogado</p>
                            <p className="mt-0.5 truncate text-sm font-medium text-foreground">
                                {subCase.lawyer
                                    ? `${subCase.lawyer.name ?? ""} ${subCase.lawyer.last_name ?? ""}`.trim()
                                    : "Sin asignar"}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                                {subCase.lawyer?.identification ?? "Sin identificación"}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="rounded-xl border border-border/50 bg-card p-4 shadow-sm">
                <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-warning/10 text-warning">
                        <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Descripción</p>
                        <p className="mt-1 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-muted-foreground">
                            {subCase.description ?? "Sin descripción"}
                        </p>
                    </div>
                </div>
            </div>

            <CaseDetailTimeline
                timeline={timeline}
                timelineLoading={isLoading}
                title="Timeline del sub-caso"
                description="Cambios de estado registrados en el backend del sub-caso."
                emptyMessage="Sin movimientos registrados para este sub-caso."
            />
        </div>
    );
}