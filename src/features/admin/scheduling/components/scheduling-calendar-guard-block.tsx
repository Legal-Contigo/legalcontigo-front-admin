"use client";

import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { Clock, User, Calendar as CalendarIcon, ArrowRight } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { cn } from "@/shared/lib/utils";
import type { ApiGuard } from "@/shared/lib/api/types";
import {
  getGuardPosition,
  getGuardStatus,
  LAWYER_PALETTE,
  type LawyerColor,
} from "./scheduling-calendar-helpers";

interface GuardEventBlockProps {
  guard: ApiGuard;
  column: number;
  totalColumns: number;
  color: LawyerColor;
}

export function GuardEventBlock({
  guard,
  column,
  totalColumns,
  color,
}: GuardEventBlockProps) {
  const pos = getGuardPosition(guard);
  const status = getGuardStatus(guard);
  const since = parseISO(guard.since);
  const until = parseISO(guard.until);

  // Equal-split columns with tight spacing
  const widthPct = (1 / totalColumns) * 100;
  const leftPct = column * widthPct;
  // Tighter gap: 1px each side instead of 3px
  const gap = totalColumns > 2 ? 1 : 2;
  const isCompact = totalColumns > 2;

  const timeLabel = `${format(since, "HH:mm")} a ${format(until, "HH:mm")}`;
  const dayLabel = format(since, "EEEE d 'de' MMMM", { locale: es });
  const statusText = status === "active" ? "en curso" : status === "past" ? "finalizada" : "programada";
  const ariaLabel = `Guardia de ${guard.lawyer_name ?? `Abogado #${guard.lawyer_id}`}, el ${dayLabel} de ${timeLabel}. Estado: ${statusText}.`;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.currentTarget.click();
    }
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          className={cn(
            "absolute rounded-lg cursor-pointer transition-all duration-300 overflow-hidden group backdrop-blur-[6px]",
            "hover:shadow-md hover:-translate-y-[0.5px] hover:z-10 border border-black/5 dark:border-white/5",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:z-20",
            status === "past" && "opacity-45 grayscale-[5%]",
            status === "active" && "shadow-md ring-1 ring-black/10 dark:ring-white/10",
            color.bgClass,
            color.borderClass,
            color.ringFocusClass,
          )}
          style={{
            top: pos.top + 1,
            height: pos.height - 2,
            left: `calc(${leftPct}% + ${gap}px)`,
            width: `calc(${widthPct}% - ${gap * 2}px)`,
          }}
          tabIndex={0}
          role="button"
          aria-label={ariaLabel}
          onKeyDown={handleKeyDown}
        >
          {/* Active pulse ring */}
          {status === "active" && !isCompact && (
            <div
              className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
              style={{ backgroundColor: color.borderHex }}
            >
              <span
                className="absolute inset-0 rounded-full animate-ping opacity-50"
                style={{ backgroundColor: color.borderHex }}
              />
            </div>
          )}

          <div className={cn("h-full flex flex-col min-w-0 justify-between", isCompact ? "px-1 py-1" : "px-2.5 py-2")}>
            <div className="flex flex-col min-w-0">
              <span
                className={cn("font-bold truncate leading-tight block tracking-wide", isCompact ? "text-[10px]" : "text-[11.5px]", color.textClass)}
              >
                {guard.lawyer_name ?? `Abogado #${guard.lawyer_id}`}
              </span>
              {pos.height > 38 && (
                <span className={cn("text-muted-foreground/90 mt-0.5 flex items-center gap-0.5 truncate font-medium", isCompact ? "text-[9px]" : "text-[10px]")}>
                  <Clock className="h-2.5 w-2.5 shrink-0 opacity-60 text-current" />
                  <span className="opacity-95 tabular-nums">{format(since, "HH:mm")} – {format(until, "HH:mm")}</span>
                </span>
              )}
            </div>
            {status === "active" && pos.height > 55 && !isCompact && (
              <span className="mt-auto text-[9.5px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                </span>
                En curso
              </span>
            )}
          </div>
        </div>
      </TooltipTrigger>
      <TooltipContent
        side="right"
        className="p-0 overflow-hidden rounded-xl shadow-2xl border border-border/50 bg-popover/98 backdrop-blur-md w-60 transition-all duration-300 z-50"
      >
        {/* Decorative dynamic accent line at the top */}
        <div className="h-[3px] w-full" style={{ backgroundColor: color.borderHex }} />
        
        {/* Tooltip header */}
        <div className="px-4 py-3.5 bg-muted/20 dark:bg-muted/10 border-b border-border/30">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-sm"
              style={{ 
                backgroundColor: `${color.borderHex}15`,
                color: color.borderHex,
                border: `1px solid ${color.borderHex}30`
              }}
            >
              <User className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <span className="font-bold text-[13px] text-foreground block truncate leading-tight">
                {guard.lawyer_name ?? `Abogado #${guard.lawyer_id}`}
              </span>
              <span className="text-[10px] text-muted-foreground font-medium block mt-0.5">
                Guardia Asignada
              </span>
            </div>
          </div>
        </div>
        
        {/* Tooltip body */}
        <div className="px-4 py-3.5 space-y-3 bg-popover">
          <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
            <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground/75" />
            <span className="capitalize font-medium text-foreground/80">
              {format(since, "EEEE d 'de' MMMM", { locale: es })}
            </span>
          </div>
          
          <div className="flex items-center gap-2.5 text-xs">
            <Clock className="h-3.5 w-3.5 text-muted-foreground/75" />
            <div className="flex items-center gap-1.5 font-medium text-foreground">
              <span className="tabular-nums bg-muted/40 px-1.5 py-0.5 rounded text-[11px] border border-border/20">
                {format(since, "HH:mm")}
              </span>
              <ArrowRight className="h-3 w-3 text-muted-foreground/40" />
              <span className="tabular-nums bg-muted/40 px-1.5 py-0.5 rounded text-[11px] border border-border/20">
                {format(until, "HH:mm")}
              </span>
            </div>
          </div>
          
          <div className="pt-2 flex items-center justify-between gap-2 border-t border-border/20 mt-1">
            <span className="text-[10px] text-muted-foreground font-medium">Estado</span>
            <Badge
              variant="outline"
              className={cn(
                "text-[9.5px] px-2 py-0.5 rounded-full font-semibold border-0",
                status === "active" && "bg-green-500/10 text-green-700 dark:text-green-400",
                status === "past" && "bg-muted text-muted-foreground",
                status === "upcoming" && "bg-blue-500/10 text-blue-700 dark:text-blue-400",
              )}
            >
              {status === "active"
                ? "En Curso"
                : status === "past"
                  ? "Finalizada"
                  : "Programada"}
            </Badge>
          </div>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}
