"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Separator } from "@/shared/components/ui/separator";
import { PriorityBadge, StatusBadge, SubjectBadge } from "@/features/shared/components";
import { useCaseDetail } from "@/shared/hooks/use-cases";
import { useApiLawyerOptions } from "@/shared/hooks/use-api-lawyer-options";
import {
    IconArrowLeft,
    IconPhone,
    IconMail,
    IconUser,
    IconCalendar,
    IconAlertTriangle,
} from "@tabler/icons-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function AdminCaseDetailPage() {
    const params = useParams();
    const router = useRouter();
    const caseId = params.id as string;

    const { caseData, activities } = useCaseDetail(caseId);
    const { getLawyerById } = useApiLawyerOptions();
    const assignedLawyer = caseData?.assigneeId ? getLawyerById(caseData.assigneeId) : undefined;

    if (!caseData) {
        return (
            <div className="flex flex-col items-center justify-center h-[50vh] space-y-4">
                <p className="text-muted-foreground">Caso no encontrado</p>
                <Button onClick={() => router.back()}>Volver</Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/admin/dashboard">
                        <IconArrowLeft className="h-5 w-5" />
                    </Link>
                </Button>
                <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <h1 className="text-xl sm:text-2xl font-bold">Caso {caseData.id}</h1>
                        <StatusBadge status={caseData.status} />
                        <PriorityBadge priority={caseData.priority} />
                        <SubjectBadge subject={caseData.subject} />
                        {caseData.needsHelp && (
                            <span className="flex items-center gap-1 text-red-500 text-xs sm:text-sm font-medium">
                                <IconAlertTriangle className="h-4 w-4" />
                                <span className="hidden sm:inline">Requiere atención</span>
                                <span className="sm:hidden">Atención</span>
                            </span>
                        )}
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground truncate">
                        Creado el {format(caseData.createdAt, "dd 'de' MMMM 'de' yyyy, HH:mm", { locale: es })}
                    </p>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Client Info */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Información del Cliente</CardTitle>
                        <CardDescription>Datos de contacto y descripción del caso</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                                    <IconUser className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Nombre</p>
                                    <p className="font-medium">{caseData.clientName}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                                    <IconMail className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Email</p>
                                    <p className="font-medium">{caseData.clientEmail}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                                    <IconPhone className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Teléfono</p>
                                    <p className="font-medium">{caseData.clientPhone}</p>
                                </div>
                            </div>
                            {caseData.scheduledCallAt && (
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10">
                                        <IconCalendar className="h-5 w-5 text-purple-500" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Llamada agendada</p>
                                        <p className="font-medium">
                                            {format(caseData.scheduledCallAt, "dd MMM yyyy, HH:mm", { locale: es })}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        <Separator />

                        <div>
                            <h4 className="font-medium mb-2">Descripción del caso</h4>
                            <p className="text-muted-foreground">{caseData.description}</p>
                        </div>

                        {caseData.report && (
                            <>
                                <Separator />
                                <div>
                                    <h4 className="font-medium mb-2 text-green-600">Reporte de cierre</h4>
                                    <p className="text-muted-foreground bg-green-50 dark:bg-green-950/20 p-4 rounded-lg">
                                        {caseData.report}
                                    </p>
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    {/* Assigned Lawyer */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Abogado Asignado</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {assignedLawyer ? (
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/10 text-blue-500 font-medium">
                                        {assignedLawyer.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                                    </div>
                                    <div>
                                        <p className="font-medium">{assignedLawyer.name}</p>
                                        <p className="text-sm text-muted-foreground">{assignedLawyer.email}</p>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-muted-foreground text-sm">Sin abogado asignado</p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Activity Log */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Historial de Actividad</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {activities.length === 0 ? (
                                <p className="text-muted-foreground text-sm">Sin actividad registrada</p>
                            ) : (
                                <div className="space-y-4">
                                    {activities.map((activity, index) => (
                                        <div key={activity.id} className="relative pl-4">
                                            {index !== activities.length - 1 && (
                                                <div className="absolute left-[5px] top-3 h-full w-px bg-border" />
                                            )}
                                            <div className="absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full bg-primary" />
                                            <div>
                                                <p className="text-sm">{activity.action}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {format(activity.timestamp, "dd MMM yyyy, HH:mm", { locale: es })}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
