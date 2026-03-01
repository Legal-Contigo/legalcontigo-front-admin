"use client";

import * as React from "react";
import {
  format,
  startOfWeek,
  addDays,
  addWeeks,
  subWeeks,
  isSameDay,
  isToday,
  startOfDay,
  parseISO,
  isSameMonth,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  addMonths,
  subMonths,
  isSameWeek,
} from "date-fns";
import { es } from "date-fns/locale";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  User,
  Layers,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { cn } from "@/shared/lib/utils";
import type { ApiGuard, ApiAvailability } from "@/shared/lib/api/types";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SchedulingCalendarProps {
  guards: ApiGuard[];
  availabilities: ApiAvailability[];
  isLoading?: boolean;
}

type ViewMode = "week" | "day";

// ─── Constants ────────────────────────────────────────────────────────────────

const HOUR_HEIGHT = 60; // px per hour — slightly more compact
const START_HOUR = 6;
const END_HOUR = 23;
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);

// Richer colour palette with CSS custom property values for inline styles
const LAWYER_PALETTE = [
  { bg: "#3b82f620", bgHover: "#3b82f630", border: "#3b82f6", text: "#1d4ed8", label: "Azul" },
  { bg: "#10b98120", bgHover: "#10b98130", border: "#10b981", text: "#047857", label: "Esmeralda" },
  { bg: "#8b5cf620", bgHover: "#8b5cf630", border: "#8b5cf6", text: "#6d28d9", label: "Violeta" },
  { bg: "#f59e0b20", bgHover: "#f59e0b30", border: "#f59e0b", text: "#b45309", label: "Ámbar" },
  { bg: "#ef444420", bgHover: "#ef444430", border: "#ef4444", text: "#dc2626", label: "Rojo" },
  { bg: "#06b6d420", bgHover: "#06b6d430", border: "#06b6d4", text: "#0891b2", label: "Cian" },
  { bg: "#d946ef20", bgHover: "#d946ef30", border: "#d946ef", text: "#a21caf", label: "Fucsia" },
  { bg: "#84cc1620", bgHover: "#84cc1630", border: "#84cc16", text: "#4d7c0f", label: "Lima" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getGuardPosition(guard: ApiGuard) {
  const since = parseISO(guard.since);
  const until = parseISO(guard.until);
  const startHour = since.getHours() + since.getMinutes() / 60;
  const endHour = until.getHours() + until.getMinutes() / 60;
  const top = (Math.max(startHour, START_HOUR) - START_HOUR) * HOUR_HEIGHT;
  const bottom = (Math.min(endHour, END_HOUR) - START_HOUR) * HOUR_HEIGHT;
  const height = Math.max(bottom - top, HOUR_HEIGHT * 0.5);
  return { top, height };
}

function getGuardsForDay(guards: ApiGuard[], day: Date) {
  return guards.filter((g) => isSameDay(parseISO(g.since), day));
}

function getGuardStatus(guard: ApiGuard): "active" | "past" | "upcoming" {
  const now = new Date();
  const since = parseISO(guard.since);
  const until = parseISO(guard.until);
  if (now >= since && now <= until) return "active";
  if (now > until) return "past";
  return "upcoming";
}

/** Count guards per day visible in current week */
function getWeekGuardCounts(guards: ApiGuard[], weekDays: Date[]) {
  const counts = new Map<string, number>();
  for (const day of weekDays) {
    counts.set(day.toISOString(), getGuardsForDay(guards, day).length);
  }
  return counts;
}

// ─── Mini Month Calendar ──────────────────────────────────────────────────────

function MiniMonth({
  date,
  onDateClick,
  currentDate,
  guards,
  onMonthChange,
}: {
  date: Date;
  onDateClick: (d: Date) => void;
  currentDate: Date;
  guards: ApiGuard[];
  onMonthChange: (d: Date) => void;
}) {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  // Pad to start on Monday
  const firstDayOfWeek = getDay(monthStart);
  const paddingDays = (firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1);
  const paddedStart = addDays(monthStart, -paddingDays);
  const allDays: Date[] = [];
  for (let i = 0; i < 42; i++) {
    allDays.push(addDays(paddedStart, i));
  }

  // Guard date set for dot indicators
  const guardDates = new Set(
    guards.map((g) => format(parseISO(g.since), "yyyy-MM-dd")),
  );

  const currentWeekStart = startOfWeek(currentDate, { weekStartsOn: 1 });

  return (
    <div className="select-none">
      {/* Month header */}
      <div className="flex items-center justify-between mb-2 px-0.5">
        <button
          onClick={() => onMonthChange(subMonths(date, 1))}
          className="p-0.5 rounded hover:bg-muted/60 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
        <span className="text-xs font-semibold text-foreground capitalize">
          {format(date, "MMMM yyyy", { locale: es })}
        </span>
        <button
          onClick={() => onMonthChange(addMonths(date, 1))}
          className="p-0.5 rounded hover:bg-muted/60 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Day of week headers */}
      <div className="grid grid-cols-7 mb-1">
        {["L", "M", "X", "J", "V", "S", "D"].map((d) => (
          <div key={d} className="text-center text-[10px] font-medium text-muted-foreground/70 py-0.5">
            {d}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-y-0.5">
        {allDays.map((day, i) => {
          const inMonth = isSameMonth(day, date);
          const isSelected = isSameDay(day, currentDate);
          const isCurrentWeek = isSameWeek(day, currentDate, { weekStartsOn: 1 });
          const hasGuards = guardDates.has(format(day, "yyyy-MM-dd"));
          const today = isToday(day);

          return (
            <button
              key={i}
              onClick={() => onDateClick(day)}
              className={cn(
                "relative h-6 w-full text-[11px] rounded-md transition-all duration-150",
                inMonth ? "text-foreground" : "text-muted-foreground/40",
                isCurrentWeek && inMonth && "bg-petroleo/5",
                isSelected && "bg-petroleo! text-white font-bold",
                today && !isSelected && "font-bold text-petroleo",
                !isSelected && "hover:bg-muted/80",
              )}
            >
              {format(day, "d")}
              {hasGuards && !isSelected && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-petroleo/60" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Lawyer Legend ─────────────────────────────────────────────────────────────

function LawyerLegend({
  colorMap,
  guards,
}: {
  colorMap: Map<number, { name: string; color: (typeof LAWYER_PALETTE)[0] }>;
  guards: ApiGuard[];
}) {
  if (colorMap.size === 0) return null;

  // Count guards per lawyer
  const countMap = new Map<number, number>();
  for (const g of guards) {
    countMap.set(g.lawyer_id, (countMap.get(g.lawyer_id) || 0) + 1);
  }

  return (
    <div>
      <div className="flex items-center gap-1.5 mb-2">
        <Layers className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="text-xs font-semibold text-foreground">Abogados</span>
      </div>
      <div className="space-y-1">
        {Array.from(colorMap.entries()).map(([id, { name, color }]) => (
          <div
            key={id}
            className="flex items-center gap-2 py-1 px-1.5 rounded-md hover:bg-muted/50 transition-colors cursor-default"
          >
            <span
              className="w-2.5 h-2.5 rounded-sm shrink-0"
              style={{ backgroundColor: color.border }}
            />
            <span className="text-xs text-foreground truncate flex-1">{name}</span>
            <span className="text-[10px] tabular-nums text-muted-foreground font-medium">
              {countMap.get(id) ?? 0}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Calendar Component ──────────────────────────────────────────────────

export function SchedulingCalendar({
  guards,
  availabilities,
  isLoading = false,
}: SchedulingCalendarProps) {
  const [currentDate, setCurrentDate] = React.useState(new Date());
  const [viewMode, setViewMode] = React.useState<ViewMode>("week");
  const [miniMonthDate, setMiniMonthDate] = React.useState(new Date());
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const hasAutoNavigated = React.useRef(false);

  // Auto-switch to day view on mobile
  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const handler = (e: MediaQueryListEvent | MediaQueryList) => {
      if (e.matches) setViewMode("day");
    };
    handler(mq);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Auto-navigate to the week of the nearest upcoming guard on first load
  React.useEffect(() => {
    if (hasAutoNavigated.current || guards.length === 0) return;
    hasAutoNavigated.current = true;

    const now = new Date();
    // Find the nearest future guard, or the most recent past guard
    const sorted = [...guards]
      .map((g) => ({ ...g, sinceDate: parseISO(g.since) }))
      .sort((a, b) => a.sinceDate.getTime() - b.sinceDate.getTime());

    const upcoming = sorted.find((g) => g.sinceDate >= now);
    const target = upcoming ?? sorted[sorted.length - 1];

    if (target) {
      setCurrentDate(target.sinceDate);
      setMiniMonthDate(target.sinceDate);

      // Scroll to the guard's start hour
      requestAnimationFrame(() => {
        if (scrollRef.current) {
          const startH = target.sinceDate.getHours();
          const scrollTo = Math.max((startH - START_HOUR - 1) * HOUR_HEIGHT, 0);
          scrollRef.current.scrollTop = scrollTo;
        }
      });
    }
  }, [guards]);

  // Scroll to current hour on mount (only if no guards trigger auto-nav)
  React.useEffect(() => {
    if (guards.length > 0) return; // auto-nav handles scroll
    if (scrollRef.current) {
      const currentHour = new Date().getHours();
      const scrollTo = Math.max((currentHour - START_HOUR - 1) * HOUR_HEIGHT, 0);
      scrollRef.current.scrollTop = scrollTo;
    }
  }, [guards.length]);

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays =
    viewMode === "week"
      ? Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
      : [startOfDay(currentDate)];

  // Build lawyer → color + name map
  const lawyerColorMap = React.useMemo(() => {
    const map = new Map<number, { name: string; color: (typeof LAWYER_PALETTE)[0] }>();
    const uniqueIds = [...new Set(guards.map((g) => g.lawyer_id))].sort((a, b) => a - b);
    uniqueIds.forEach((id, idx) => {
      const guard = guards.find((g) => g.lawyer_id === id);
      map.set(id, {
        name: guard?.lawyer_name ?? `Abogado #${id}`,
        color: LAWYER_PALETTE[idx % LAWYER_PALETTE.length],
      });
    });
    return map;
  }, [guards]);

  // Guard counts for this week
  const guardCounts = React.useMemo(
    () => getWeekGuardCounts(guards, weekDays),
    [guards, weekDays],
  );

  // Current time line
  const now = new Date();
  const currentTimeTop =
    (now.getHours() + now.getMinutes() / 60 - START_HOUR) * HOUR_HEIGHT;
  const showCurrentTime =
    currentTimeTop >= 0 && currentTimeTop <= (END_HOUR - START_HOUR) * HOUR_HEIGHT;

  // Navigation helpers
  const goBack = () =>
    setCurrentDate((d) => (viewMode === "week" ? subWeeks(d, 1) : addDays(d, -1)));
  const goForward = () =>
    setCurrentDate((d) => (viewMode === "week" ? addWeeks(d, 1) : addDays(d, 1)));
  const goToday = () => {
    setCurrentDate(new Date());
    setMiniMonthDate(new Date());
  };
  const handleMiniDateClick = (d: Date) => {
    setCurrentDate(d);
    setMiniMonthDate(d);
  };

  // Availability summary for sidebar
  const availSummary = availabilities.map((a) => ({
    ...a,
    sinceFormatted: a.since.slice(0, 5),
    untilFormatted: a.until.slice(0, 5),
  }));

  // Count total guards this week
  const weekGuardTotal = Array.from(guardCounts.values()).reduce((a, b) => a + b, 0);

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex h-full gap-0 overflow-hidden">
        {/* ═══════════════ Left Sidebar ═══════════════ */}
        <div className="hidden lg:flex flex-col w-56 shrink-0 border-r border-border/50 pr-3 mr-3 gap-5 overflow-y-auto">
          {/* Mini month */}
          <MiniMonth
            date={miniMonthDate}
            onDateClick={handleMiniDateClick}
            currentDate={currentDate}
            guards={guards}
            onMonthChange={setMiniMonthDate}
          />

          {/* Stats */}
          <div className="rounded-lg bg-petroleo/5 p-3 space-y-2">
            <span className="text-xs font-semibold text-petroleo">
              Esta semana
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-petroleo tabular-nums">{weekGuardTotal}</span>
              <span className="text-xs text-muted-foreground">
                {weekGuardTotal === 1 ? "guardia" : "guardias"}
              </span>
            </div>
          </div>

          {/* Lawyer legend */}
          <LawyerLegend colorMap={lawyerColorMap} guards={guards} />

          {/* Availability legend */}
          {availSummary.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs font-semibold text-foreground">Horarios</span>
              </div>
              <div className="space-y-1.5">
                {availSummary.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between py-1 px-1.5 rounded-md bg-gold/8"
                  >
                    <span className="text-xs font-medium text-foreground">{a.name}</span>
                    <span className="text-[10px] tabular-nums text-muted-foreground">
                      {a.sinceFormatted}–{a.untilFormatted}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ═══════════════ Main Calendar Area ═══════════════ */}
        <div className="flex flex-col flex-1 min-w-0">
          {/* ── Toolbar ── */}
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 pb-3">
            <div className="flex items-center gap-1.5">
              {/* Navigation */}
              <div className="flex items-center bg-muted/40 rounded-lg p-0.5">
                <button
                  onClick={goBack}
                  className="p-1.5 rounded-md hover:bg-background hover:shadow-sm transition-all text-muted-foreground hover:text-foreground"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={goForward}
                  className="p-1.5 rounded-md hover:bg-background hover:shadow-sm transition-all text-muted-foreground hover:text-foreground"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs font-medium border-border/60"
                onClick={goToday}
              >
                Hoy
              </Button>

              <div className="ml-1">
                <h3 className="text-xs sm:text-sm font-bold text-foreground leading-tight">
                  {viewMode === "week"
                    ? format(weekDays[0], "d MMM", { locale: es }) +
                      " — " +
                      format(weekDays[weekDays.length - 1], "d MMM", { locale: es })
                    : format(currentDate, "EEEE d", { locale: es })}
                </h3>
                <p className="text-[10px] sm:text-[11px] text-muted-foreground leading-tight capitalize">
                  {format(currentDate, "MMMM yyyy", { locale: es })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* View toggle */}
              <div className="flex items-center rounded-lg border border-border/60 bg-background p-0.5 shadow-sm">
                <button
                  onClick={() => setViewMode("week")}
                  className={cn(
                    "px-3 py-1 text-xs font-medium rounded-md transition-all duration-200",
                    viewMode === "week"
                      ? "bg-petroleo text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  Semana
                </button>
                <button
                  onClick={() => setViewMode("day")}
                  className={cn(
                    "px-3 py-1 text-xs font-medium rounded-md transition-all duration-200",
                    viewMode === "day"
                      ? "bg-petroleo text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  Día
                </button>
              </div>
            </div>
          </div>

          {/* ── Loading ── */}
          {isLoading && (
            <div className="flex items-center justify-center flex-1">
              <div className="flex flex-col items-center gap-3">
                <div className="relative h-10 w-10">
                  <div className="absolute inset-0 rounded-full border-2 border-petroleo/20" />
                  <div className="absolute inset-0 rounded-full border-2 border-petroleo border-t-transparent animate-spin" />
                </div>
                <span className="text-xs text-muted-foreground">
                  Cargando calendario...
                </span>
              </div>
            </div>
          )}

          {/* ── Calendar Grid ── */}
          {!isLoading && (
            <div className="flex flex-col flex-1 min-h-0 rounded-xl border border-border/50 bg-background overflow-hidden shadow-sm">
              {/* Day headers */}
              <div className="flex bg-muted/30 border-b border-border/50">
                {/* Time gutter placeholder */}
                <div className="w-10 sm:w-14 shrink-0 border-r border-border/30" />
                {/* Day columns */}
                {weekDays.map((day) => {
                  const today = isToday(day);
                  const count = guardCounts.get(day.toISOString()) ?? 0;

                  return (
                    <div
                      key={day.toISOString()}
                      className={cn(
                        "flex-1 min-w-0 text-center py-2.5 px-1 border-l border-border/30 first:border-l-0 transition-colors",
                        today && "bg-petroleo/5",
                      )}
                    >
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                        {format(day, "EEE", { locale: es })}
                      </p>
                      <div className="flex items-center justify-center gap-1.5 mt-1">
                        <span
                          className={cn(
                            "text-lg font-bold leading-none transition-all",
                            today
                              ? "text-white bg-petroleo rounded-full w-8 h-8 flex items-center justify-center"
                              : "text-foreground",
                          )}
                        >
                          {format(day, "d")}
                        </span>
                        {count > 0 && !today && (
                          <span className="text-[9px] font-bold text-petroleo bg-petroleo/10 rounded-full px-1.5 py-0.5 tabular-nums leading-none">
                            {count}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Scrollable time grid */}
              <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto overflow-x-hidden relative"
              >
                <div
                  className="relative flex"
                  style={{ height: (END_HOUR - START_HOUR) * HOUR_HEIGHT }}
                >
                  {/* Time gutter */}
                  <div className="w-10 sm:w-14 shrink-0 relative border-r border-border/30 bg-muted/10">
                    {HOURS.map((hour) => (
                      <div
                        key={hour}
                        className="absolute left-0 right-0 flex items-start justify-end pr-2 -translate-y-1/2"
                        style={{ top: (hour - START_HOUR) * HOUR_HEIGHT }}
                      >
                        <span className="text-[10px] text-muted-foreground/80 font-medium tabular-nums">
                          {hour.toString().padStart(2, "0")}:00
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Day columns */}
                  {weekDays.map((day) => {
                    const dayGuards = getGuardsForDay(guards, day);
                    const grouped = groupOverlapping(dayGuards);
                    const today = isToday(day);

                    return (
                      <div
                        key={day.toISOString()}
                        className={cn(
                          "flex-1 min-w-0 relative border-l border-border/30 first:border-l-0",
                          today && "bg-petroleo/2",
                        )}
                      >
                        {/* Hour grid lines */}
                        {HOURS.map((hour) => (
                          <div
                            key={hour}
                            className="absolute left-0 right-0 border-t border-border/25"
                            style={{ top: (hour - START_HOUR) * HOUR_HEIGHT }}
                          />
                        ))}
                        {/* Half-hour lines */}
                        {HOURS.map((hour) => (
                          <div
                            key={`h-${hour}`}
                            className="absolute left-0 right-0 border-t border-dotted border-border/15"
                            style={{
                              top: (hour - START_HOUR) * HOUR_HEIGHT + HOUR_HEIGHT / 2,
                            }}
                          />
                        ))}

                        {/* Availability light bands */}
                        {availabilities.map((avail) => {
                          const [sH, sM] = avail.since.split(":").map(Number);
                          const [eH, eM] = avail.until.split(":").map(Number);
                          const sD = sH + (sM || 0) / 60;
                          const eD = eH + (eM || 0) / 60;
                          const top =
                            (Math.max(sD, START_HOUR) - START_HOUR) * HOUR_HEIGHT;
                          const bottom =
                            (Math.min(eD, END_HOUR) - START_HOUR) * HOUR_HEIGHT;
                          const height = bottom - top;
                          if (height <= 0) return null;
                          return (
                            <div
                              key={`av-${avail.id}`}
                              className="absolute left-0 right-0 pointer-events-none"
                              style={{
                                top,
                                height,
                                background:
                                  "repeating-linear-gradient(135deg, transparent, transparent 4px, rgba(208,186,147,0.06) 4px, rgba(208,186,147,0.06) 8px)",
                                borderLeft: "2px solid rgba(208,186,147,0.25)",
                              }}
                            />
                          );
                        })}

                        {/* Guard event blocks */}
                        {grouped.map(({ guard, column, totalColumns }) => {
                          const pos = getGuardPosition(guard);
                          const entry = lawyerColorMap.get(guard.lawyer_id);
                          const color = entry?.color ?? LAWYER_PALETTE[0];
                          const status = getGuardStatus(guard);
                          const since = parseISO(guard.since);
                          const until = parseISO(guard.until);
                          const widthPct = (1 / totalColumns) * 100;
                          const leftPct = column * widthPct;

                          return (
                            <Tooltip key={guard.id}>
                              <TooltipTrigger asChild>
                                <div
                                  className={cn(
                                    "absolute rounded-md cursor-pointer transition-all duration-200 overflow-hidden group",
                                    "hover:shadow-lg hover:z-10",
                                    status === "past" && "opacity-40",
                                    status === "active" && "shadow-md",
                                  )}
                                  style={{
                                    top: pos.top + 1,
                                    height: pos.height - 2,
                                    left: `calc(${leftPct}% + 3px)`,
                                    width: `calc(${widthPct}% - 6px)`,
                                    backgroundColor: color.bg,
                                    borderLeft: `3px solid ${color.border}`,
                                  }}
                                  onMouseEnter={(e) => {
                                    (e.currentTarget as HTMLElement).style.backgroundColor = color.bgHover;
                                  }}
                                  onMouseLeave={(e) => {
                                    (e.currentTarget as HTMLElement).style.backgroundColor = color.bg;
                                  }}
                                >
                                  {/* Active pulse ring */}
                                  {status === "active" && (
                                    <div
                                      className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
                                      style={{ backgroundColor: color.border }}
                                    >
                                      <span
                                        className="absolute inset-0 rounded-full animate-ping opacity-50"
                                        style={{ backgroundColor: color.border }}
                                      />
                                    </div>
                                  )}

                                  <div className="px-2 py-1.5 h-full flex flex-col min-w-0">
                                    <span
                                      className="text-[11px] font-bold truncate leading-tight"
                                      style={{ color: color.text }}
                                    >
                                      {guard.lawyer_name ?? `Abogado #${guard.lawyer_id}`}
                                    </span>
                                    {pos.height > 38 && (
                                      <span className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1 truncate">
                                        <Clock className="h-2.5 w-2.5 shrink-0 opacity-60" />
                                        {format(since, "HH:mm")} – {format(until, "HH:mm")}
                                      </span>
                                    )}
                                    {status === "active" && pos.height > 55 && (
                                      <span className="mt-auto text-[9px] font-semibold text-green-700 flex items-center gap-0.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                        En curso
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </TooltipTrigger>
                              <TooltipContent
                                side="right"
                                className="p-0 overflow-hidden rounded-lg shadow-xl border-0 w-56"
                              >
                                {/* Tooltip header */}
                                <div
                                  className="px-3 py-2"
                                  style={{ backgroundColor: color.bg }}
                                >
                                  <div className="flex items-center gap-2">
                                    <div
                                      className="w-7 h-7 rounded-md flex items-center justify-center"
                                      style={{ backgroundColor: color.border + "30" }}
                                    >
                                      <User
                                        className="h-3.5 w-3.5"
                                        style={{ color: color.text }}
                                      />
                                    </div>
                                    <span
                                      className="font-bold text-sm"
                                      style={{ color: color.text }}
                                    >
                                      {guard.lawyer_name ?? `Abogado #${guard.lawyer_id}`}
                                    </span>
                                  </div>
                                </div>
                                {/* Tooltip body */}
                                <div className="px-3 py-2.5 space-y-2 bg-popover">
                                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <CalendarIcon className="h-3.5 w-3.5 opacity-60" />
                                    <span className="capitalize">
                                      {format(since, "EEEE d 'de' MMMM", { locale: es })}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 text-xs">
                                    <Clock className="h-3.5 w-3.5 opacity-60 text-muted-foreground" />
                                    <span className="font-semibold text-foreground tabular-nums">
                                      {format(since, "HH:mm")}
                                    </span>
                                    <ArrowRight className="h-3 w-3 text-muted-foreground/50" />
                                    <span className="font-semibold text-foreground tabular-nums">
                                      {format(until, "HH:mm")}
                                    </span>
                                  </div>
                                  <Badge
                                    variant="outline"
                                    className={cn(
                                      "text-[10px] mt-1",
                                      status === "active" &&
                                        "bg-green-500/10 text-green-700 border-green-200",
                                      status === "past" && "text-muted-foreground",
                                      status === "upcoming" &&
                                        "bg-blue-500/10 text-blue-700 border-blue-200",
                                    )}
                                  >
                                    {status === "active"
                                      ? "En Curso"
                                      : status === "past"
                                        ? "Finalizada"
                                        : "Programada"}
                                  </Badge>
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          );
                        })}

                        {/* Current time indicator */}
                        {today && showCurrentTime && (
                          <div
                            className="absolute left-0 right-0 z-20 pointer-events-none"
                            style={{ top: currentTimeTop }}
                          >
                            <div className="flex items-center">
                              <div className="w-2 h-2 rounded-full bg-red-500 -translate-x-1 shadow-sm ring-2 ring-red-500/20" />
                              <div className="flex-1 h-[1.5px] bg-red-500/60" />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── Empty state ── */}
          {!isLoading && guards.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-petroleo/10 mb-4">
                <CalendarIcon className="h-7 w-7 text-petroleo/60" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                Sin guardias programadas
              </p>
              <p className="text-xs text-muted-foreground mt-1.5 max-w-xs leading-relaxed">
                Las guardias asignadas se mostrarán como bloques en el
                calendario semanal.
              </p>
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}

// ─── Overlap grouping ─────────────────────────────────────────────────────────

interface GroupedGuard {
  guard: ApiGuard;
  column: number;
  totalColumns: number;
}

function groupOverlapping(guards: ApiGuard[]): GroupedGuard[] {
  if (guards.length === 0) return [];

  const sorted = [...guards].sort(
    (a, b) => parseISO(a.since).getTime() - parseISO(b.since).getTime(),
  );

  const clusters: ApiGuard[][] = [];
  let currentCluster: ApiGuard[] = [sorted[0]];
  let clusterEnd = parseISO(sorted[0].until).getTime();

  for (let i = 1; i < sorted.length; i++) {
    const guardStart = parseISO(sorted[i].since).getTime();
    if (guardStart < clusterEnd) {
      currentCluster.push(sorted[i]);
      clusterEnd = Math.max(clusterEnd, parseISO(sorted[i].until).getTime());
    } else {
      clusters.push(currentCluster);
      currentCluster = [sorted[i]];
      clusterEnd = parseISO(sorted[i].until).getTime();
    }
  }
  clusters.push(currentCluster);

  const result: GroupedGuard[] = [];
  for (const cluster of clusters) {
    const columns: number[] = new Array(cluster.length).fill(0);
    const ends: number[] = [];

    for (let i = 0; i < cluster.length; i++) {
      const start = parseISO(cluster[i].since).getTime();
      let col = 0;
      while (col < ends.length && ends[col] > start) {
        col++;
      }
      columns[i] = col;
      ends[col] = parseISO(cluster[i].until).getTime();
    }

    const totalColumns = Math.max(...columns) + 1;
    cluster.forEach((guard, i) => {
      result.push({ guard, column: columns[i], totalColumns });
    });
  }

  return result;
}
