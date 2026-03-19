"use client";

import * as React from "react";
import {
  format,
  isSameDay,
  isToday,
  parseISO,
  isSameMonth,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  addDays,
  addMonths,
  subMonths,
  isSameWeek,
} from "date-fns";
import { es } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { ApiGuard } from "@/shared/lib/api/types";

interface MiniMonthProps {
  date: Date;
  onDateClick: (d: Date) => void;
  currentDate: Date;
  guards: ApiGuard[];
  onMonthChange: (d: Date) => void;
}

export function MiniMonth({
  date,
  onDateClick,
  currentDate,
  guards,
  onMonthChange,
}: MiniMonthProps) {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  // Pad to start on Monday
  const firstDayOfWeek = getDay(monthStart);
  const paddingDays = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
  const paddedStart = addDays(monthStart, -paddingDays);
  const allDays: Date[] = [];
  for (let i = 0; i < 42; i++) {
    allDays.push(addDays(paddedStart, i));
  }

  // Guard date set for dot indicators
  const guardDates = new Set(
    guards.map((g) => format(parseISO(g.since), "yyyy-MM-dd")),
  );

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
