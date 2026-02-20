"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { Badge } from "@/shared/components/ui/badge";
import { getLawyers, mockCases } from "@/shared/lib/mock-data";
import { Mail, Briefcase, CheckCircle2, Clock, Shield, ShieldOff } from "lucide-react";

export default function AdminLawyersPage() {
    const lawyers = getLawyers();

    const getLawyerStats = (lawyerId: string) => {
        const assignedCases = mockCases.filter((c) => c.assigneeId === lawyerId);
        const activeCases = assignedCases.filter((c) => c.status !== "finalizado");
        const completedCases = assignedCases.filter((c) => c.status === "finalizado");
        const escalated = assignedCases.filter((c) => c.needsHelp);
        return { total: assignedCases.length, active: activeCases.length, completed: completedCases.length, escalated: escalated.length };
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Abogados Asociados</h1>
                <p className="text-muted-foreground">
                    Gestiona el equipo de abogados y monitorea su disponibilidad de guardia
                </p>
            </div>

            {/* Stats Overview */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Abogados</CardTitle>
                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{lawyers.length}</div>
                    </CardContent>
                </Card>
                <Card className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">En Guardia</CardTitle>
                        <Shield className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">
                            {lawyers.filter((l) => l.onDuty).length}
                        </div>
                    </CardContent>
                </Card>
                <Card className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Casos Activos Total</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {mockCases.filter((c) => c.assigneeId && c.status !== "finalizado").length}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Lawyers Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {lawyers.map((lawyer) => {
                    const stats = getLawyerStats(lawyer.id);
                    return (
                        <Card key={lawyer.id} className={`hover:shadow-lg transition-shadow ${lawyer.onDuty ? "border-green-500/30" : "opacity-75"}`}>
                            <CardHeader>
                                <div className="flex items-center gap-4">
                                    <div className="relative">
                                        <Avatar className="h-14 w-14">
                                            <AvatarImage src={lawyer.avatar} alt={lawyer.name} />
                                            <AvatarFallback className="text-lg">
                                                {lawyer.name
                                                    .split(" ")
                                                    .map((n) => n[0])
                                                    .join("")
                                                    .slice(0, 2)
                                                    .toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        {lawyer.onDuty && (
                                            <span className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-green-500 border-2 border-background" />
                                        )}
                                    </div>
                                    <div className="grid gap-1">
                                        <div className="flex items-center gap-2">
                                            <CardTitle className="text-lg">{lawyer.name}</CardTitle>
                                            {lawyer.onDuty ? (
                                                <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30 text-xs">
                                                    <Shield className="mr-1 h-3 w-3" />
                                                    En Guardia
                                                </Badge>
                                            ) : (
                                                <Badge variant="outline" className="text-gray-400 border-gray-300 text-xs">
                                                    <ShieldOff className="mr-1 h-3 w-3" />
                                                    No disponible
                                                </Badge>
                                            )}
                                        </div>
                                        <CardDescription className="flex items-center gap-1 text-sm">
                                            <Mail className="h-3 w-3" />
                                            {lawyer.email}
                                        </CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {lawyer.specialties && lawyer.specialties.length > 0 && (
                                    <div className="flex flex-wrap gap-1">
                                        {lawyer.specialties.map((s) => (
                                            <Badge key={s} variant="secondary" className="text-xs capitalize">
                                                {s}
                                            </Badge>
                                        ))}
                                    </div>
                                )}
                                <div className="flex flex-wrap gap-2">
                                    <Badge variant="secondary" className="bg-blue-100 text-blue-700 hover:bg-blue-100/80 dark:bg-blue-900/30 dark:text-blue-400">
                                        {stats.active} activos
                                    </Badge>
                                    <Badge variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-100/80 dark:bg-green-900/30 dark:text-green-400">
                                        {stats.completed} cerrados
                                    </Badge>
                                    {stats.escalated > 0 && (
                                        <Badge variant="destructive" className="text-xs">
                                            {stats.escalated} escalados
                                        </Badge>
                                    )}
                                    <Badge variant="outline">
                                        {stats.total} total
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
