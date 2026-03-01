"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { StatusBadge, PriorityBadge } from "@/features/shared/components";
import { mockCases } from "@/shared/lib/mock-data";
import { IconArrowLeft } from "@tabler/icons-react";
import type { Case } from "@/shared/lib/types";
import { toast } from "sonner";
import {
    CaseClientInfoCard,
    CaseSchedulingCard,
    CaseExecutionCard,
    CaseClosureCard,
    CaseFinalizedCard,
    CaseSidebar,
} from "@/features/lawyer/components";

export default function LawyerCaseManagementPage() {
    const params = useParams();
    const router = useRouter();
    const caseId = params.id as string;

    const initialCase = mockCases.find((c) => c.id === caseId);
    const [caseData, setCaseData] = React.useState<Case | null>(initialCase || null);
    const [report, setReport] = React.useState("");
    const [scheduledDate, setScheduledDate] = React.useState<Date | undefined>(
        initialCase?.scheduledCallAt || undefined
    );
    const [callCompleted, setCallCompleted] = React.useState(initialCase?.callCompleted || false);
    const [missedReason, setMissedReason] = React.useState("");
    const [isLoading, setIsLoading] = React.useState(false);

    if (!caseData) {
        return (
            <div className="flex flex-col items-center justify-center h-[50vh] space-y-4">
                <p className="text-muted-foreground">Caso no encontrado</p>
                <Button onClick={() => router.back()}>Volver</Button>
            </div>
        );
    }

    const isNew = caseData.status === "asignado" && !caseData.receivedAt;
    const canFinalize = report.trim().length > 0 && callCompleted;

    const handleMarkAsReceived = () => {
        setCaseData((prev) =>
            prev ? { ...prev, receivedAt: new Date(), status: "recibido" } : null
        );
        toast.success("Caso marcado como recibido");
    };

    const handleScheduleCall = () => {
        if (scheduledDate) {
            setCaseData((prev) =>
                prev ? { ...prev, scheduledCallAt: scheduledDate, status: "en_llamada" } : null
            );
            toast.success("Llamada agendada exitosamente");
        }
    };

    const handleCallToggle = (completed: boolean) => {
        setCallCompleted(completed);
        if (!completed) setReport("");
    };

    const handleReschedule = () => {
        if (missedReason.trim()) {
            setCallCompleted(false);
            setScheduledDate(undefined);
            setCaseData((prev) =>
                prev ? { ...prev, callMissedReason: missedReason, scheduledCallAt: null, status: "recibido" } : null
            );
            setMissedReason("");
            toast.info("Caso marcado para re-agendar");
        }
    };

    const handleNeedHelp = () => {
        setCaseData((prev) => (prev ? { ...prev, needsHelp: true } : null));
        toast.warning("Solicitud de ayuda enviada al Master");
    };

    const handleFinalize = async () => {
        setIsLoading(true);
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setCaseData((prev) =>
            prev ? { ...prev, report, closedAt: new Date(), status: "finalizado", callCompleted: true } : null
        );
        setIsLoading(false);
        toast.success("Caso finalizado exitosamente");
    };

    const whatsappLink = `https://wa.me/${caseData.clientPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
        `Hola ${caseData.clientName}, soy su abogado de LegalContigo. Me comunico respecto a su caso ${caseData.id}.`
    )}`;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3 sm:gap-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/lawyer/dashboard">
                        <IconArrowLeft className="h-5 w-5" />
                    </Link>
                </Button>
                <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <h1 className="text-xl sm:text-2xl font-bold">{caseData.clientName}</h1>
                        <StatusBadge status={caseData.status} />
                        <PriorityBadge priority={caseData.priority} />
                    </div>
                    <p className="text-muted-foreground font-mono text-xs sm:text-sm truncate">{caseData.id}</p>
                </div>
            </div>

            {/* Mark as Received Banner */}
            {isNew && (
                <Card className="border-blue-500 bg-blue-50 dark:bg-blue-950/30">
                    <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 p-4 sm:p-6">
                        <div>
                            <h3 className="font-semibold text-blue-700 dark:text-blue-400">¡Nuevo caso asignado!</h3>
                            <p className="text-xs sm:text-sm text-blue-600 dark:text-blue-300">
                                Debes marcar este caso como recibido para comenzar.
                            </p>
                        </div>
                        <Button size="default" onClick={handleMarkAsReceived} className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto sm:size-lg">
                            MARCAR COMO RECIBIDO
                        </Button>
                    </CardContent>
                </Card>
            )}

            {/* Main Content */}
            {!isNew && (
                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-2 space-y-6">
                        <CaseClientInfoCard caseData={caseData} />
                        <CaseSchedulingCard
                            caseData={caseData}
                            scheduledDate={scheduledDate}
                            onScheduledDateChange={setScheduledDate}
                            onScheduleCall={handleScheduleCall}
                            whatsappLink={whatsappLink}
                        />
                        {caseData.scheduledCallAt && caseData.status !== "finalizado" && (
                            <CaseExecutionCard
                                callCompleted={callCompleted}
                                onCallToggle={handleCallToggle}
                                missedReason={missedReason}
                                onMissedReasonChange={setMissedReason}
                                onReschedule={handleReschedule}
                            />
                        )}
                        {callCompleted && caseData.status !== "finalizado" && (
                            <CaseClosureCard
                                report={report}
                                onReportChange={setReport}
                                canFinalize={canFinalize}
                                isLoading={isLoading}
                                onFinalize={handleFinalize}
                            />
                        )}
                        {caseData.status === "finalizado" && <CaseFinalizedCard caseData={caseData} />}
                    </div>
                    <CaseSidebar caseData={caseData} onNeedHelp={handleNeedHelp} />
                </div>
            )}
        </div>
    );
}
