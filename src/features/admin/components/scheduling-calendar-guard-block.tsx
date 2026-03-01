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

  return (
    <Tooltip>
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
            left: `calc(${leftPct}% + ${gap}px)`,
            width: `calc(${widthPct}% - ${gap * 2}px)`,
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
          {status === "active" && !isCompact && (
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

          <div className={cn("h-full flex flex-col min-w-0", isCompact ? "px-1 py-1" : "px-2 py-1.5")}>
            <span
              className={cn("font-bold truncate leading-tight", isCompact ? "text-[10px]" : "text-[11px]")}
              style={{ color: color.text }}
            >
              {guard.lawyer_name ?? `Abogado #${guard.lawyer_id}`}
            </span>
            {pos.height > 38 && (
              <span className={cn("text-muted-foreground mt-0.5 flex items-center gap-0.5 truncate", isCompact ? "text-[9px]" : "text-[10px]")}>
                <Clock className="h-2.5 w-2.5 shrink-0 opacity-60" />
                {format(since, "HH:mm")} – {format(until, "HH:mm")}
              </span>
            )}
            {status === "active" && pos.height > 55 && !isCompact && (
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
        <div className="px-3 py-2.5" style={{ backgroundColor: color.border }}>
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-md flex items-center justify-center"
              style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
            >
              <User className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-bold text-sm text-white">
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
}
