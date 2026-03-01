"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Separator } from "@/shared/components/ui/separator";
import { Textarea } from "@/shared/components/ui/textarea";
import { Label } from "@/shared/components/ui/label";
import { Calendar } from "@/shared/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover";
import { PriorityBadge, StatusBadge } from "@/features/shared/components";
import { mockCases } from "@/shared/lib/mock-data";
import {
    IconArrowLeft,
    IconPhone,
    IconMail,
    IconUser,
    IconBrandWhatsapp,
    IconCalendar,
    IconCheck,
    IconX,
    IconAlertTriangle,
    IconLoader2,
} from "@tabler/icons-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/shared/lib/utils";
import type { Case } from "@/shared/lib/types";
import { toast } from "sonner";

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
        if (!completed) {
            setReport("");
        }
    };

    const handleReschedule = () => {
        if (missedReason.trim()) {
            setCallCompleted(false);
            setScheduledDate(undefined);
            setCaseData((prev) =>
                prev
                    ? { ...prev, callMissedReason: missedReason, scheduledCallAt: null, status: "recibido" }
                    : null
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
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setCaseData((prev) =>
            prev
                ? { ...prev, report, closedAt: new Date(), status: "finalizado", callCompleted: true }
                : null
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
                            <h3 className="font-semibold text-blue-700 dark:text-blue-400">
                                ¡Nuevo caso asignado!
                            </h3>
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
                    {/* Client Info & Actions */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Client Info Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Información del Cliente</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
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
                                </div>
                                <Separator />
                                <div>
                                    <h4 className="font-medium mb-2">Descripción del caso</h4>
                                    <p className="text-muted-foreground">{caseData.description}</p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Agenda Section */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Agendar</CardTitle>
                                <CardDescription>Coordina la comunicación con el cliente</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex flex-wrap gap-3">
                                    <Button variant="outline" className="gap-2" asChild>
                                        <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                                            <IconBrandWhatsapp className="h-5 w-5 text-green-500" />
                                            Contactar por WhatsApp
                                        </a>
                                    </Button>

                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button variant="outline" className="gap-2">
                                                <IconCalendar className="h-5 w-5" />
                                                {scheduledDate
                                                    ? format(scheduledDate, "dd MMM yyyy", { locale: es })
                                                    : "Agendar Llamada"}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar
                                                mode="single"
                                                selected={scheduledDate}
                                                onSelect={setScheduledDate}
                                                initialFocus
                                            />
                                            <div className="p-3 border-t">
                                                <Button
                                                    size="sm"
                                                    className="w-full"
                                                    onClick={handleScheduleCall}
                                                    disabled={!scheduledDate}
                                                >
                                                    Confirmar
                                                </Button>
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                </div>

                                {caseData.scheduledCallAt && (
                                    <div className="flex items-center gap-2 p-3 rounded-lg bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300">
                                        <IconCalendar className="h-5 w-5" />
                                        <span>
                                            Llamada agendada para:{" "}
                                            <strong>
                                                {format(caseData.scheduledCallAt, "dd 'de' MMMM 'a las' HH:mm", {
                                                    locale: es,
                                                })}
                                            </strong>
                                        </span>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Execution Section */}
                        {caseData.scheduledCallAt && caseData.status !== "finalizado" && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Ejecución</CardTitle>
                                    <CardDescription>Registra el resultado de la llamada</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex flex-col sm:flex-row gap-3">
                                        <Button
                                            variant={callCompleted ? "default" : "outline"}
                                            className={cn("flex-1 gap-2", callCompleted && "bg-green-600 hover:bg-green-700")}
                                            onClick={() => handleCallToggle(true)}
                                        >
                                            <IconCheck className="h-5 w-5" />
                                            Llamada realizada
                                        </Button>
                                        <Button
                                            variant={!callCompleted ? "destructive" : "outline"}
                                            className="flex-1 gap-2"
                                            onClick={() => handleCallToggle(false)}
                                        >
                                            <IconX className="h-5 w-5" />
                                            No se realizó
                                        </Button>
                                    </div>

                                    {!callCompleted && (
                                        <div className="space-y-3 p-4 rounded-lg bg-red-50 dark:bg-red-950/30">
                                            <Label htmlFor="missedReason">Motivo (obligatorio)</Label>
                                            <Textarea
                                                id="missedReason"
                                                placeholder="Explica por qué no se pudo realizar la llamada..."
                                                value={missedReason}
                                                onChange={(e) => setMissedReason(e.target.value)}
                                            />
                                            <Button
                                                variant="outline"
                                                onClick={handleReschedule}
                                                disabled={!missedReason.trim()}
                                            >
                                                Re-agendar llamada
                                            </Button>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        )}

                        {/* Closure Section */}
                        {callCompleted && caseData.status !== "finalizado" && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Cierre del Caso</CardTitle>
                                    <CardDescription>Completa el reporte para finalizar</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="report">Reporte de cierre</Label>
                                        <Textarea
                                            id="report"
                                            placeholder="Escribe un resumen detallado de la solución brindada al cliente..."
                                            value={report}
                                            onChange={(e) => setReport(e.target.value)}
                                            className="min-h-[150px]"
                                        />
                                    </div>
                                    <Button
                                        size="lg"
                                        className="w-full"
                                        disabled={!canFinalize || isLoading}
                                        onClick={handleFinalize}
                                    >
                                        {isLoading ? (
                                            <>
                                                <IconLoader2 className="mr-2 h-5 w-5 animate-spin" />
                                                Finalizando...
                                            </>
                                        ) : (
                                            "Finalizar Caso"
                                        )}
                                    </Button>
                                </CardContent>
                            </Card>
                        )}

                        {/* Finalized State */}
                        {caseData.status === "finalizado" && (
                            <Card className="border-green-500 bg-green-50 dark:bg-green-950/30">
                                <CardHeader>
                                    <CardTitle className="text-green-700 dark:text-green-400 flex items-center gap-2">
                                        <IconCheck className="h-6 w-6" />
                                        Caso Finalizado
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground">{caseData.report}</p>
                                    {caseData.closedAt && (
                                        <p className="text-sm text-muted-foreground mt-4">
                                            Cerrado el{" "}
                                            {format(caseData.closedAt, "dd 'de' MMMM 'de' yyyy", { locale: es })}
                                        </p>
                                    )}
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-4">
                        {/* Help Button */}
                        {caseData.status !== "finalizado" && !caseData.needsHelp && (
                            <Button
                                variant="outline"
                                className="w-full gap-2 border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
                                onClick={handleNeedHelp}
                            >
                                <IconAlertTriangle className="h-5 w-5" />
                                Necesito Ayuda
                            </Button>
                        )}

                        {caseData.needsHelp && (
                            <Card className="border-red-500 bg-red-50 dark:bg-red-950/30">
                                <CardContent className="p-4">
                                    <div className="flex items-center gap-2 text-red-600">
                                        <IconAlertTriangle className="h-5 w-5" />
                                        <span className="font-medium">Ayuda solicitada</span>
                                    </div>
                                    <p className="text-sm text-red-600/80 mt-1">
                                        El Master ha sido notificado
                                    </p>
                                </CardContent>
                            </Card>
                        )}

                        {/* Case Summary */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Resumen</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Creado</span>
                                    <span>{format(caseData.createdAt, "dd/MM/yyyy", { locale: es })}</span>
                                </div>
                                {caseData.receivedAt && (
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Recibido</span>
                                        <span>{format(caseData.receivedAt, "dd/MM/yyyy", { locale: es })}</span>
                                    </div>
                                )}
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Estado</span>
                                    <StatusBadge status={caseData.status} />
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Prioridad</span>
                                    <PriorityBadge priority={caseData.priority} />
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            )}
        </div>
    );
}
