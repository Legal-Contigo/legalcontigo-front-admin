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
    <div className="flex flex-col flex-1 min-h-0 rounded-xl border border-border/50 bg-background overflow-hidden shadow-sm">
      {/* Day headers */}
      <div className="flex bg-muted/30 border-b border-border/50">
        <div className="w-10 sm:w-14 shrink-0 border-r border-border/30" />
        {weekDays.map((day) => {
          const today = isToday(day);
          const count = guardCounts.get(day.toISOString()) ?? 0;
          return (
            <div key={day.toISOString()} className={cn("flex-1 min-w-0 text-center py-2.5 px-1 border-l border-border/30 first:border-l-0 transition-colors", today && "bg-petroleo/5")}>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{format(day, "EEE", { locale: es })}</p>
              <div className="flex items-center justify-center gap-1.5 mt-1">
                <span className={cn("text-lg font-bold leading-none transition-all", today ? "text-white bg-petroleo rounded-full w-8 h-8 flex items-center justify-center" : "text-foreground")}>{format(day, "d")}</span>
                {count > 0 && !today && <span className="text-[9px] font-bold text-petroleo bg-petroleo/10 rounded-full px-1.5 py-0.5 tabular-nums leading-none">{count}</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Scrollable time grid */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto overflow-x-hidden relative">
        <div className="relative flex" style={{ height: (END_HOUR - START_HOUR) * HOUR_HEIGHT }}>
          {/* Time gutter */}
          <div className="w-10 sm:w-14 shrink-0 relative border-r border-border/30 bg-muted/10">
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
            return (
              <div key={day.toISOString()} className={cn("flex-1 min-w-0 relative border-l border-border/30 first:border-l-0", today && "bg-petroleo/2")}>
                {/* Hour lines */}
                {HOURS.map((hour) => (<div key={hour} className="absolute left-0 right-0 border-t border-border/25" style={{ top: (hour - START_HOUR) * HOUR_HEIGHT }} />))}
                {HOURS.map((hour) => (<div key={`h-${hour}`} className="absolute left-0 right-0 border-t border-dotted border-border/15" style={{ top: (hour - START_HOUR) * HOUR_HEIGHT + HOUR_HEIGHT / 2 }} />))}

                {/* Availability bands */}
                {availabilities.map((avail) => {
                  const [sH, sM] = avail.since.split(":").map(Number);
                  const [eH, eM] = avail.until.split(":").map(Number);
                  const top = (Math.max(sH + (sM || 0) / 60, START_HOUR) - START_HOUR) * HOUR_HEIGHT;
                  const height = (Math.min(eH + (eM || 0) / 60, END_HOUR) - START_HOUR) * HOUR_HEIGHT - top;
                  if (height <= 0) return null;
                  return (
                    <div key={`av-${avail.id}`} className="absolute left-0 right-0 pointer-events-none" style={{ top, height, background: "repeating-linear-gradient(135deg, transparent, transparent 6px, rgba(208,186,147,0.03) 6px, rgba(208,186,147,0.03) 12px)", borderLeft: "2px solid rgba(208,186,147,0.12)" }} />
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
                  <div className="absolute left-0 right-0 z-20 pointer-events-none" style={{ top: currentTimeTop }}>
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
  );
}
