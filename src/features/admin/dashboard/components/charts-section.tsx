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

// Mock chart data: casos nuevos vs finalizados por día
const chartData = [
    { date: "2025-12-01", nuevos: 3, finalizados: 1 },
    { date: "2025-12-02", nuevos: 5, finalizados: 2 },
    { date: "2025-12-03", nuevos: 2, finalizados: 3 },
    { date: "2025-12-04", nuevos: 4, finalizados: 4 },
    { date: "2025-12-05", nuevos: 6, finalizados: 3 },
    { date: "2025-12-06", nuevos: 1, finalizados: 2 },
    { date: "2025-12-07", nuevos: 0, finalizados: 1 },
    { date: "2025-12-08", nuevos: 4, finalizados: 3 },
    { date: "2025-12-09", nuevos: 7, finalizados: 5 },
    { date: "2025-12-10", nuevos: 3, finalizados: 4 },
    { date: "2025-12-11", nuevos: 5, finalizados: 2 },
    { date: "2025-12-12", nuevos: 2, finalizados: 6 },
    { date: "2025-12-13", nuevos: 3, finalizados: 3 },
    { date: "2025-12-14", nuevos: 1, finalizados: 2 },
    { date: "2025-12-15", nuevos: 4, finalizados: 1 },
    { date: "2025-12-16", nuevos: 6, finalizados: 4 },
    { date: "2025-12-17", nuevos: 8, finalizados: 5 },
    { date: "2025-12-18", nuevos: 3, finalizados: 6 },
    { date: "2025-12-19", nuevos: 5, finalizados: 4 },
    { date: "2025-12-20", nuevos: 2, finalizados: 3 },
    { date: "2025-12-21", nuevos: 1, finalizados: 1 },
    { date: "2025-12-22", nuevos: 3, finalizados: 2 },
    { date: "2025-12-23", nuevos: 4, finalizados: 3 },
    { date: "2025-12-24", nuevos: 1, finalizados: 2 },
    { date: "2025-12-25", nuevos: 0, finalizados: 0 },
    { date: "2025-12-26", nuevos: 2, finalizados: 1 },
    { date: "2025-12-27", nuevos: 3, finalizados: 2 },
    { date: "2025-12-28", nuevos: 1, finalizados: 3 },
    { date: "2025-12-29", nuevos: 5, finalizados: 4 },
    { date: "2025-12-30", nuevos: 4, finalizados: 3 },
    { date: "2025-12-31", nuevos: 2, finalizados: 5 },
    { date: "2026-01-01", nuevos: 1, finalizados: 0 },
    { date: "2026-01-02", nuevos: 3, finalizados: 1 },
    { date: "2026-01-03", nuevos: 4, finalizados: 2 },
    { date: "2026-01-04", nuevos: 2, finalizados: 3 },
    { date: "2026-01-05", nuevos: 5, finalizados: 2 },
    { date: "2026-01-06", nuevos: 6, finalizados: 4 },
    { date: "2026-01-07", nuevos: 3, finalizados: 5 },
    { date: "2026-01-08", nuevos: 7, finalizados: 3 },
    { date: "2026-01-09", nuevos: 4, finalizados: 6 },
    { date: "2026-01-10", nuevos: 5, finalizados: 4 },
    { date: "2026-01-11", nuevos: 2, finalizados: 3 },
    { date: "2026-01-12", nuevos: 3, finalizados: 2 },
    { date: "2026-01-13", nuevos: 6, finalizados: 5 },
    { date: "2026-01-14", nuevos: 4, finalizados: 4 },
    { date: "2026-01-15", nuevos: 5, finalizados: 3 },
    { date: "2026-01-16", nuevos: 3, finalizados: 4 },
    { date: "2026-01-17", nuevos: 7, finalizados: 5 },
    { date: "2026-01-18", nuevos: 2, finalizados: 6 },
    { date: "2026-01-19", nuevos: 1, finalizados: 2 },
    { date: "2026-01-20", nuevos: 4, finalizados: 3 },
    { date: "2026-01-21", nuevos: 5, finalizados: 4 },
    { date: "2026-01-22", nuevos: 6, finalizados: 5 },
    { date: "2026-01-23", nuevos: 3, finalizados: 4 },
    { date: "2026-01-24", nuevos: 4, finalizados: 2 },
    { date: "2026-01-25", nuevos: 2, finalizados: 3 },
    { date: "2026-01-26", nuevos: 1, finalizados: 1 },
    { date: "2026-01-27", nuevos: 5, finalizados: 3 },
    { date: "2026-01-28", nuevos: 6, finalizados: 4 },
    { date: "2026-01-29", nuevos: 4, finalizados: 5 },
    { date: "2026-01-30", nuevos: 7, finalizados: 6 },
    { date: "2026-01-31", nuevos: 3, finalizados: 4 },
    { date: "2026-02-01", nuevos: 4, finalizados: 2 },
    { date: "2026-02-02", nuevos: 2, finalizados: 3 },
    { date: "2026-02-03", nuevos: 5, finalizados: 4 },
    { date: "2026-02-04", nuevos: 6, finalizados: 3 },
    { date: "2026-02-05", nuevos: 3, finalizados: 5 },
    { date: "2026-02-06", nuevos: 7, finalizados: 4 },
    { date: "2026-02-07", nuevos: 4, finalizados: 6 },
    { date: "2026-02-08", nuevos: 2, finalizados: 3 },
    { date: "2026-02-09", nuevos: 1, finalizados: 2 },
    { date: "2026-02-10", nuevos: 5, finalizados: 4 },
    { date: "2026-02-11", nuevos: 6, finalizados: 5 },
    { date: "2026-02-12", nuevos: 4, finalizados: 3 },
    { date: "2026-02-13", nuevos: 3, finalizados: 4 },
    { date: "2026-02-14", nuevos: 5, finalizados: 5 },
    { date: "2026-02-15", nuevos: 2, finalizados: 3 },
    { date: "2026-02-16", nuevos: 1, finalizados: 1 },
    { date: "2026-02-17", nuevos: 4, finalizados: 3 },
    { date: "2026-02-18", nuevos: 6, finalizados: 2 },
    { date: "2026-02-19", nuevos: 5, finalizados: 3 },
    { date: "2026-02-20", nuevos: 3, finalizados: 1 },
]

const chartConfig = {
    cases: {
        label: "Casos",
    },
    nuevos: {
        label: "Casos Nuevos",
        color: "#003839",
    },
    finalizados: {
        label: "Finalizados",
        color: "#D0BA93",
    },
} satisfies ChartConfig

export function ChartsSection() {
    const [timeRange, setTimeRange] = React.useState("90d")

    const rangeParams = React.useMemo(() => {
        const until = new Date()
        const since = new Date(until)

        if (timeRange === "30d") {
            since.setDate(since.getDate() - 30)
        } else if (timeRange === "7d") {
            since.setDate(since.getDate() - 7)
        } else {
            since.setDate(since.getDate() - 90)
        }

        return {
            since: since.toISOString().slice(0, 10),
            until: until.toISOString().slice(0, 10),
        }
    }, [timeRange])

    const { data, isError } = useCasesActivity(rangeParams)

    const apiChartData = React.useMemo(
        () => mapCaseActivityToChartData(data?.data ?? []),
        [data?.data],
    )

    const fallbackData = chartData.filter((item) => {
        const date = new Date(item.date)
        const referenceDate = new Date()
        let daysToSubtract = 90
        if (timeRange === "30d") {
            daysToSubtract = 30
        } else if (timeRange === "7d") {
            daysToSubtract = 7
        }
        const startDate = new Date(referenceDate)
        startDate.setDate(startDate.getDate() - daysToSubtract)
        return date >= startDate
    })

    const filteredData = apiChartData.length > 0 ? apiChartData : fallbackData
    const isUsingFallback = isError || apiChartData.length === 0

    return (
        <Card className="@container/card">
            <CardHeader>
                <CardTitle className="text-petroleo">Actividad de Casos</CardTitle>
                <CardDescription>
                    <span className="hidden @[540px]/card:block">
                        {isUsingFallback ? "Mock temporal mientras activity termina de estabilizarse" : "Actividad diaria obtenida del backend"}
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
                        <ToggleGroupItem value="90d">90 días</ToggleGroupItem>
                        <ToggleGroupItem value="30d">30 días</ToggleGroupItem>
                        <ToggleGroupItem value="7d">7 días</ToggleGroupItem>
                    </ToggleGroup>
                    <Select value={timeRange} onValueChange={setTimeRange}>
                        <SelectTrigger
                            className="flex w-40 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate @[767px]/card:hidden"
                            size="sm"
                            aria-label="Select a value"
                        >
                            <SelectValue placeholder="Últimos 3 meses" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                            <SelectItem value="90d" className="rounded-lg">
                                Últimos 90 días
                            </SelectItem>
                            <SelectItem value="30d" className="rounded-lg">
                                Últimos 30 días
                            </SelectItem>
                            <SelectItem value="7d" className="rounded-lg">
                                Últimos 7 días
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
                                    stopOpacity={1.0}
                                />
                                <stop
                                    offset="95%"
                                    stopColor="var(--color-nuevos)"
                                    stopOpacity={0.1}
                                />
                            </linearGradient>
                            <linearGradient id="fillFinalizados" x1="0" y1="0" x2="0" y2="1">
                                <stop
                                    offset="5%"
                                    stopColor="var(--color-finalizados)"
                                    stopOpacity={0.8}
                                />
                                <stop
                                    offset="95%"
                                    stopColor="var(--color-finalizados)"
                                    stopOpacity={0.1}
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
                            stackId="a"
                        />
                        <Area
                            dataKey="nuevos"
                            type="natural"
                            fill="url(#fillNuevos)"
                            stroke="var(--color-nuevos)"
                            stackId="a"
                        />
                    </AreaChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
