"use client";

import * as React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { PriorityBadge, StatusBadge } from "@/features/shared/components";
import { mockCases } from "@/shared/lib/mock-data";
import { Eye, Briefcase } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { Case } from "@/shared/lib/types";

export default function LawyerCasesPage() {
    const { data: session } = useSession();
    const userId = session?.user?.id;

    const [cases, setCases] = React.useState<Case[]>([]);
    const [filter, setFilter] = React.useState("active");

    React.useEffect(() => {
        const myCases = mockCases.filter((c) => c.assigneeId === userId);
        setCases(myCases);
    }, [userId]);

    const filteredCases = React.useMemo(() => {
        switch (filter) {
            case "active":
                return cases.filter((c) => c.status !== "finalizado");
            case "completed":
                return cases.filter((c) => c.status === "finalizado");
            default:
                return cases;
        }
    }, [cases, filter]);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Mis Casos</h1>
                <p className="text-muted-foreground">
                    Historial completo de todos tus casos asignados
                </p>
            </div>

            {/* Cases Table */}
            <div className="space-y-4">
                <Tabs value={filter} onValueChange={setFilter}>
                    <TabsList>
                        <TabsTrigger value="all">
                            Todos
                            <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">
                                {cases.length}
                            </span>
                        </TabsTrigger>
                        <TabsTrigger value="active">
                            Activos
                            <span className="ml-2 rounded-full bg-blue-500/20 text-blue-600 px-2 py-0.5 text-xs">
                                {cases.filter((c) => c.status !== "finalizado").length}
                            </span>
                        </TabsTrigger>
                        <TabsTrigger value="completed">
                            Finalizados
                            <span className="ml-2 rounded-full bg-green-500/20 text-green-600 px-2 py-0.5 text-xs">
                                {cases.filter((c) => c.status === "finalizado").length}
                            </span>
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value={filter} className="mt-4">
                        {filteredCases.length === 0 ? (
                            <Card>
                                <CardContent className="flex flex-col items-center justify-center py-10">
                                    <Briefcase className="h-12 w-12 text-muted-foreground/50 mb-4" />
                                    <p className="text-muted-foreground">No hay casos para mostrar</p>
                                </CardContent>
                            </Card>
                        ) : (
                            <Card>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-[100px]">ID</TableHead>
                                            <TableHead>Cliente</TableHead>
                                            <TableHead>Descripcion</TableHead>
                                            <TableHead>Fecha</TableHead>
                                            <TableHead>Estado</TableHead>
                                            <TableHead>Prioridad</TableHead>
                                            <TableHead className="text-right">Acciones</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredCases.map((caseItem) => (
                                            <TableRow key={caseItem.id}>
                                                <TableCell className="font-mono text-sm">{caseItem.id}</TableCell>
                                                <TableCell>
                                                    <div>
                                                        <p className="font-medium">{caseItem.clientName}</p>
                                                        <p className="text-sm text-muted-foreground">{caseItem.clientEmail}</p>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="max-w-[200px]">
                                                    <p className="truncate text-sm">{caseItem.description}</p>
                                                </TableCell>
                                                <TableCell className="text-sm">
                                                    {format(caseItem.createdAt, "dd MMM yyyy", { locale: es })}
                                                </TableCell>
                                                <TableCell>
                                                    <StatusBadge status={caseItem.status} />
                                                </TableCell>
                                                <TableCell>
                                                    <PriorityBadge priority={caseItem.priority} />
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="ghost" size="sm" asChild>
                                                        <Link href={`/lawyer/case/${caseItem.id}`}>
                                                            <Eye className="h-4 w-4" />
                                                        </Link>
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </Card>
                        )}
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
