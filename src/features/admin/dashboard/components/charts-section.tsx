"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card"
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    type ChartConfig,
} from "@/shared/components/ui/chart"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/shared/components/ui/select"
import {
    ToggleGroup,
    ToggleGroupItem,
} from "@/shared/components/ui/toggle-group"
import { mapCaseActivityToChartData, useCasesActivity } from "@/shared/hooks/use-cases"

const chartConfig = {
    cases: {
        label: "Casos",
    },
    nuevos: {
        label: "Casos Nuevos",
        color: "var(--petroleo)",
    },
    finalizados: {
        label: "Finalizados",
        color: "var(--gold)",
    },
} satisfies ChartConfig

export function ChartsSection() {
    const [timeRange, setTimeRange] = React.useState("7d")

    const rangeParams = React.useMemo(() => {
        const until = new Date()
        const since = new Date(until)

        if (timeRange === "30d") {
            since.setDate(since.getDate() - 30)
        } else if (timeRange === "15d") {
            since.setDate(since.getDate() - 15)
        } else {
            since.setDate(since.getDate() - 7)
        }

        return {
            since: since.toISOString().slice(0, 10),
            until: until.toISOString().slice(0, 10),
        }
    }, [timeRange])

    const { data } = useCasesActivity(rangeParams)

    const filteredData = React.useMemo(() => {
        // If we have actual data, use it
        if (data?.data && data.data.length > 0) {
            return mapCaseActivityToChartData(data.data);
        }

        // Otherwise (loading, empty or initial state), return skeleton data of 0s
        // This allows Recharts to mount a flat chart and animate upwards when real data arrives
        const days = timeRange === "30d" ? 30 : timeRange === "15d" ? 15 : 7;
        const skeleton = [];
        for (let i = days; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            skeleton.push({
                date: d.toISOString().slice(0, 10),
                nuevos: 0,
                finalizados: 0,
            });
        }
        return skeleton;
    }, [data, timeRange]);

    return (
        <Card className="@container/card">
            <CardHeader>
                <CardTitle className="text-petroleo">Actividad de Casos</CardTitle>
                <CardDescription>
                    <span className="hidden @[540px]/card:block">
                        Casos nuevos vs finalizados por día
                    </span>
                    <span className="@[540px]/card:hidden">Nuevos vs Finalizados</span>
                </CardDescription>
                <CardAction>
                    <ToggleGroup
                        type="single"
                        value={timeRange}
                        onValueChange={(value) => value && setTimeRange(value)}
                        variant="outline"
                        className="hidden *:data-[slot=toggle-group-item]:px-4! @[767px]/card:flex"
                    >
                        <ToggleGroupItem value="7d">7 días</ToggleGroupItem>
                        <ToggleGroupItem value="15d">15 días</ToggleGroupItem>
                        <ToggleGroupItem value="30d">30 días</ToggleGroupItem>
                    </ToggleGroup>
                    <Select value={timeRange} onValueChange={setTimeRange}>
                        <SelectTrigger
                            className="flex w-40 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate @[767px]/card:hidden"
                            size="sm"
                            aria-label="Select a value"
                        >
                            <SelectValue placeholder="Últimos 7 días" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                            <SelectItem value="7d" className="rounded-lg">
                                Últimos 7 días
                            </SelectItem>
                            <SelectItem value="15d" className="rounded-lg">
                                Últimos 15 días
                            </SelectItem>
                            <SelectItem value="30d" className="rounded-lg">
                                Últimos 30 días
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </CardAction>
            </CardHeader>
            <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
                <ChartContainer
                    config={chartConfig}
                    className="aspect-auto h-62.5 w-full"
                >
                    <AreaChart data={filteredData}>
                        <defs>
                            <linearGradient id="fillNuevos" x1="0" y1="0" x2="0" y2="1">
                                <stop
                                    offset="5%"
                                    stopColor="var(--color-nuevos)"
                                    stopOpacity={0.36}
                                />
                                <stop
                                    offset="95%"
                                    stopColor="var(--color-nuevos)"
                                    stopOpacity={0.04}
                                />
                            </linearGradient>
                            <linearGradient id="fillFinalizados" x1="0" y1="0" x2="0" y2="1">
                                <stop
                                    offset="5%"
                                    stopColor="var(--color-finalizados)"
                                    stopOpacity={0.28}
                                />
                                <stop
                                    offset="95%"
                                    stopColor="var(--color-finalizados)"
                                    stopOpacity={0.05}
                                />
                            </linearGradient>
                        </defs>
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="date"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            minTickGap={32}
                            tickFormatter={(value) => {
                                const date = new Date(value)
                                return date.toLocaleDateString("es-ES", {
                                    month: "short",
                                    day: "numeric",
                                })
                            }}
                        />
                        <ChartTooltip
                            cursor={false}
                            content={
                                <ChartTooltipContent
                                    labelFormatter={(value) => {
                                        return new Date(value).toLocaleDateString("es-ES", {
                                            month: "short",
                                            day: "numeric",
                                        })
                                    }}
                                    indicator="dot"
                                />
                            }
                        />
                        <Area
                            dataKey="finalizados"
                            type="natural"
                            fill="url(#fillFinalizados)"
                            stroke="var(--color-finalizados)"
                            strokeWidth={2}
                            stackId="a"
                        />
                        <Area
                            dataKey="nuevos"
                            type="natural"
                            fill="url(#fillNuevos)"
                            stroke="var(--color-nuevos)"
                            strokeWidth={2}
                            stackId="a"
                        />
                    </AreaChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
