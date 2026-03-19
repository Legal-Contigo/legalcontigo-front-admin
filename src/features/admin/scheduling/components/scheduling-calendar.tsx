"use client";

import * as React from "react";
import {
  format,
  startOfWeek,
  addDays,
  addWeeks,
  subWeeks,
  startOfDay,
  parseISO,
} from "date-fns";
import { es } from "date-fns/locale";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { TooltipProvider } from "@/shared/components/ui/tooltip";
import { cn } from "@/shared/lib/utils";
import {
  type SchedulingCalendarProps,
  type ViewMode,
  type LawyerColor,
  HOUR_HEIGHT,
  START_HOUR,
  END_HOUR,
  LAWYER_PALETTE,
  getWeekGuardCounts,
} from "./scheduling-calendar-helpers";
import { MiniMonth } from "./scheduling-calendar-mini-month";
import { LawyerLegend } from "./scheduling-calendar-legend";
import { CalendarGrid } from "./scheduling-calendar-grid";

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

  // Auto-navigate to nearest guard on first load
  React.useEffect(() => {
    if (hasAutoNavigated.current || guards.length === 0) return;
    hasAutoNavigated.current = true;
    const now = new Date();
    const sorted = [...guards]
      .map((g) => ({ ...g, sinceDate: parseISO(g.since) }))
      .sort((a, b) => a.sinceDate.getTime() - b.sinceDate.getTime());
    const upcoming = sorted.find((g) => g.sinceDate >= now);
    const target = upcoming ?? sorted[sorted.length - 1];
    if (target) {
      setCurrentDate(target.sinceDate);
      setMiniMonthDate(target.sinceDate);
      requestAnimationFrame(() => {
        if (scrollRef.current) {
          const startH = target.sinceDate.getHours();
          scrollRef.current.scrollTop = Math.max((startH - START_HOUR - 1) * HOUR_HEIGHT, 0);
        }
      });
    }
  }, [guards]);

  // Scroll to current hour on mount (no guards)
  React.useEffect(() => {
    if (guards.length > 0) return;
    if (scrollRef.current) {
      const currentHour = new Date().getHours();
      scrollRef.current.scrollTop = Math.max((currentHour - START_HOUR - 1) * HOUR_HEIGHT, 0);
    }
  }, [guards.length]);

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays =
    viewMode === "week"
      ? Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
      : [startOfDay(currentDate)];

  const lawyerColorMap = React.useMemo(() => {
    const map = new Map<number, { name: string; color: LawyerColor }>();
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

  const guardCounts = React.useMemo(() => getWeekGuardCounts(guards, weekDays), [guards, weekDays]);

  const now = new Date();
  const currentTimeTop = (now.getHours() + now.getMinutes() / 60 - START_HOUR) * HOUR_HEIGHT;
  const showCurrentTime = currentTimeTop >= 0 && currentTimeTop <= (END_HOUR - START_HOUR) * HOUR_HEIGHT;

  const goBack = () => setCurrentDate((d) => (viewMode === "week" ? subWeeks(d, 1) : addDays(d, -1)));
  const goForward = () => setCurrentDate((d) => (viewMode === "week" ? addWeeks(d, 1) : addDays(d, 1)));
  const goToday = () => { setCurrentDate(new Date()); setMiniMonthDate(new Date()); };
  const handleMiniDateClick = (d: Date) => { setCurrentDate(d); setMiniMonthDate(d); };

  const availSummary = availabilities.map((a) => ({
    ...a,
    sinceFormatted: a.since.slice(0, 5),
    untilFormatted: a.until.slice(0, 5),
  }));
  const weekGuardTotal = Array.from(guardCounts.values()).reduce((a, b) => a + b, 0);

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex h-full gap-0 overflow-hidden">
        {/* ═══ Left Sidebar ═══ */}
        <div className="hidden lg:flex flex-col w-56 shrink-0 border-r border-border/50 pr-3 mr-3 gap-5 overflow-y-auto">
          <MiniMonth date={miniMonthDate} onDateClick={handleMiniDateClick} currentDate={currentDate} guards={guards} onMonthChange={setMiniMonthDate} />
          <div className="rounded-lg bg-petroleo/5 p-3 space-y-2">
            <span className="text-xs font-semibold text-petroleo">Esta semana</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-petroleo tabular-nums">{weekGuardTotal}</span>
              <span className="text-xs text-muted-foreground">{weekGuardTotal === 1 ? "guardia" : "guardias"}</span>
            </div>
          </div>
          <LawyerLegend colorMap={lawyerColorMap} guards={guards} />
          {availSummary.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs font-semibold text-foreground">Horarios</span>
              </div>
              <div className="space-y-1.5">
                {availSummary.map((a) => (
                  <div key={a.id} className="flex items-center justify-between py-1 px-1.5 rounded-md bg-gold/8">
                    <span className="text-xs font-medium text-foreground">{a.name}</span>
                    <span className="text-[10px] tabular-nums text-muted-foreground">{a.sinceFormatted}–{a.untilFormatted}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ═══ Main Calendar Area ═══ */}
        <div className="flex flex-col flex-1 min-w-0">
          {/* Toolbar */}
          <CalendarToolbar
            viewMode={viewMode}
            setViewMode={setViewMode}
            weekDays={weekDays}
            currentDate={currentDate}
            goBack={goBack}
            goForward={goForward}
            goToday={goToday}
          />

          {isLoading && <CalendarLoadingState />}

          {!isLoading && guards.length > 0 && (
            <CalendarGrid
              weekDays={weekDays}
              guards={guards}
              availabilities={availabilities}
              guardCounts={guardCounts}
              lawyerColorMap={lawyerColorMap}
              scrollRef={scrollRef}
              currentTimeTop={currentTimeTop}
              showCurrentTime={showCurrentTime}
            />
          )}

          {!isLoading && guards.length === 0 && <CalendarEmptyState />}
        </div>
      </div>
    </TooltipProvider>
  );
}

// ─── Toolbar ──────────────────────────────────────────────────────────────────

function CalendarToolbar({
  viewMode, setViewMode, weekDays, currentDate, goBack, goForward, goToday,
}: {
  viewMode: ViewMode; setViewMode: (v: ViewMode) => void;
  weekDays: Date[]; currentDate: Date;
  goBack: () => void; goForward: () => void; goToday: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 pb-3">
      <div className="flex items-center gap-1.5">
        <div className="flex items-center bg-muted/40 rounded-lg p-0.5">
          <button onClick={goBack} className="p-1.5 rounded-md hover:bg-background hover:shadow-sm transition-all text-muted-foreground hover:text-foreground">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button onClick={goForward} className="p-1.5 rounded-md hover:bg-background hover:shadow-sm transition-all text-muted-foreground hover:text-foreground">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <Button variant="outline" size="sm" className="h-7 px-2.5 text-xs font-medium border-border/60" onClick={goToday}>Hoy</Button>
        <div className="ml-1">
          <h3 className="text-xs sm:text-sm font-bold text-foreground leading-tight">
            {viewMode === "week"
              ? format(weekDays[0], "d MMM", { locale: es }) + " — " + format(weekDays[weekDays.length - 1], "d MMM", { locale: es })
              : format(currentDate, "EEEE d", { locale: es })}
          </h3>
          <p className="text-[10px] sm:text-[11px] text-muted-foreground leading-tight capitalize">
            {format(currentDate, "MMMM yyyy", { locale: es })}
          </p>
        </div>
      </div>
      <div className="flex items-center rounded-lg border border-border/60 bg-background p-0.5 shadow-sm">
        {(["week", "day"] as const).map((mode) => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            className={cn(
              "px-3 py-1 text-xs font-medium rounded-md transition-all duration-200",
              viewMode === mode ? "bg-petroleo text-white shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {mode === "week" ? "Semana" : "Día"}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Loading ──────────────────────────────────────────────────────────────────

function CalendarLoadingState() {
  return (
    <div className="flex items-center justify-center flex-1">
      <div className="flex flex-col items-center gap-3">
        <div className="relative h-10 w-10">
          <div className="absolute inset-0 rounded-full border-2 border-petroleo/20" />
          <div className="absolute inset-0 rounded-full border-2 border-petroleo border-t-transparent animate-spin" />
        </div>
        <span className="text-xs text-muted-foreground">Cargando calendario...</span>
      </div>
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function CalendarEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-petroleo/10 mb-4">
        <CalendarIcon className="h-7 w-7 text-petroleo/60" />
      </div>
      <p className="text-sm font-semibold text-foreground">Sin guardias programadas</p>
      <p className="text-xs text-muted-foreground mt-1.5 max-w-xs leading-relaxed">
        Las guardias asignadas se mostrarán como bloques en el calendario semanal.
      </p>
    </div>
  );
}



