"use client";

import * as React from "react";
import { format, isToday } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/shared/lib/utils";
import type { ApiGuard, ApiAvailability } from "@/shared/lib/api/types";
import {
  HOUR_HEIGHT,
  START_HOUR,
  END_HOUR,
  HOURS,
  LAWYER_PALETTE,
  getGuardsForDay,
  groupOverlapping,
  type LawyerColor,
} from "./scheduling-calendar-helpers";
import { GuardEventBlock } from "./scheduling-calendar-guard-block";

interface CalendarGridProps {
  weekDays: Date[];
  guards: ApiGuard[];
  availabilities: ApiAvailability[];
  guardCounts: Map<string, number>;
  lawyerColorMap: Map<number, { name: string; color: LawyerColor }>;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  currentTimeTop: number;
  showCurrentTime: boolean;
}

export function CalendarGrid({
  weekDays, guards, availabilities, guardCounts, lawyerColorMap, scrollRef, currentTimeTop, showCurrentTime,
}: CalendarGridProps) {
  return (
    <div 
      className="flex flex-col flex-1 min-h-0 rounded-xl border border-border/50 bg-background overflow-hidden shadow-sm"
      role="grid"
      aria-label="Calendario semanal de guardias"
    >
      {/* Day headers */}
      <div className="flex bg-muted/30 border-b border-border/50" role="row">
        <div className="w-10 sm:w-14 shrink-0 border-r border-border/30" role="columnheader" aria-hidden="true" />
        {weekDays.map((day) => {
          const today = isToday(day);
          const count = guardCounts.get(day.toISOString()) ?? 0;
          const dayLabel = format(day, "EEEE d 'de' MMMM", { locale: es });
          return (
            <div 
              key={day.toISOString()} 
              className={cn("flex-1 min-w-0 text-center py-2.5 px-1 border-l border-border/30 first:border-l-0 transition-colors", today && "bg-petroleo/[0.03]")}
              role="columnheader"
              aria-label={`${dayLabel}${count > 0 ? `, ${count} guardias programadas` : ""}`}
              aria-current={today ? "date" : undefined}
            >
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{format(day, "EEE", { locale: es })}</p>
              <div className="flex items-center justify-center gap-1.5 mt-1">
                <span className={cn("text-lg font-bold leading-none transition-all", today ? "text-white bg-petroleo rounded-full w-8 h-8 flex items-center justify-center shadow-sm" : "text-foreground")}>{format(day, "d")}</span>
                {count > 0 && !today && <span className="text-[9px] font-bold text-petroleo bg-petroleo/10 dark:bg-petroleo/20 rounded-full px-1.5 py-0.5 tabular-nums leading-none">{count}</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Scrollable time grid */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto overflow-x-hidden relative" role="rowgroup">
        <div className="relative flex" style={{ height: (END_HOUR - START_HOUR) * HOUR_HEIGHT }} role="row">
          {/* Time gutter */}
          <div className="w-10 sm:w-14 shrink-0 relative border-r border-border/30 bg-muted/10" role="gridcell" aria-hidden="true">
            {HOURS.map((hour) => (
              <div key={hour} className="absolute left-0 right-0 flex items-start justify-end pr-2 -translate-y-1/2" style={{ top: (hour - START_HOUR) * HOUR_HEIGHT }}>
                <span className="text-[10px] text-muted-foreground/80 font-medium tabular-nums">{hour.toString().padStart(2, "0")}:00</span>
              </div>
            ))}
          </div>

          {/* Day columns */}
          {weekDays.map((day) => {
            const dayGuards = getGuardsForDay(guards, day);
            const grouped = groupOverlapping(dayGuards);
            const today = isToday(day);
            const dayLabel = format(day, "EEEE d 'de' MMMM", { locale: es });
            return (
              <div 
                key={day.toISOString()} 
                className={cn("flex-1 min-w-0 relative border-l border-border/30 first:border-l-0", today && "bg-petroleo/[0.01]")}
                role="gridcell"
                aria-label={`Guardias para el ${dayLabel}`}
              >
                {/* Hour lines */}
                {HOURS.map((hour) => (<div key={hour} className="absolute left-0 right-0 border-t border-border/12" style={{ top: (hour - START_HOUR) * HOUR_HEIGHT }} />))}
                {HOURS.map((hour) => (<div key={`h-${hour}`} className="absolute left-0 right-0 border-t border-dotted border-border/6" style={{ top: (hour - START_HOUR) * HOUR_HEIGHT + HOUR_HEIGHT / 2 }} />))}

                {/* Availability bands */}
                {availabilities.map((avail) => {
                  const [sH, sM] = avail.since.split(":").map(Number);
                  const [eH, eM] = avail.until.split(":").map(Number);
                  const top = (Math.max(sH + (sM || 0) / 60, START_HOUR) - START_HOUR) * HOUR_HEIGHT;
                  const height = (Math.min(eH + (eM || 0) / 60, END_HOUR) - START_HOUR) * HOUR_HEIGHT - top;
                  if (height <= 0) return null;
                  return (
                    <div 
                      key={`av-${avail.id}`} 
                      className="absolute left-0 right-0 pointer-events-none border-l-2 border-amber-500/20 dark:border-amber-400/15 bg-amber-500/[0.02] dark:bg-amber-400/[0.01] transition-all duration-300" 
                      style={{ top, height }} 
                    />
                  );
                })}

                {/* Guard blocks */}
                {grouped.map(({ guard, column, totalColumns }) => {
                  const entry = lawyerColorMap.get(guard.lawyer_id);
                  const color = entry?.color ?? LAWYER_PALETTE[0];
                  return <GuardEventBlock key={guard.id} guard={guard} column={column} totalColumns={totalColumns} color={color} />;
                })}

                {/* Current time indicator */}
                {today && showCurrentTime && (
                  <div 
                    className="absolute left-0 right-0 z-20 pointer-events-none" 
                    style={{ top: currentTimeTop }}
                    role="time"
                    aria-label="Hora actual"
                    aria-current="time"
                  >
                    <div className="flex items-center">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500 -translate-x-1.2 shadow-sm ring-4 ring-red-500/20 animate-pulse" />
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
  );
}
