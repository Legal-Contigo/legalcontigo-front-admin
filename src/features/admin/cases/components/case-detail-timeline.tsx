"use client";

import { Badge } from "@/shared/components/ui/badge";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { Clock, Activity, type LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { CaseActivityItem } from "@/features/admin/cases/lib/case-api-mappers";

interface CaseDetailTimelineProps {
  timeline: CaseActivityItem[];
  timelineLoading: boolean;
  title?: string;
  description?: string;
  emptyMessage?: string;
  icon?: LucideIcon;
  iconClassName?: string;
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("es-VE", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getEventColor(title: string) {
  const lower = title.toLowerCase();
  if (lower.includes("asignado") || lower.includes("abogado")) return "bg-info";
  if (lower.includes("cancelado") || lower.includes("cancelación") || lower.includes("cancelacion")) return "bg-destructive";
  if (lower.includes("estado") || lower.includes("cambio")) return "bg-warning";
  if (lower.includes("actualización") || lower.includes("update")) return "bg-petroleo dark:bg-primary";
  if (lower.includes("finalizado") || lower.includes("completado")) return "bg-success";
  return "bg-petroleo dark:bg-primary";
}

export function CaseDetailTimeline({
  timeline,
  timelineLoading,
  title = "Actividad",
  description,
  emptyMessage = "Sin movimientos registrados.",
  icon: HeaderIcon = Activity,
  iconClassName = "bg-petroleo/10 text-petroleo dark:bg-primary/15 dark:text-primary",
}: CaseDetailTimelineProps) {
  const latestItem = timeline[0];

  return (
    <div className="h-full min-h-[35rem] rounded-xl border border-border/50 bg-card shadow-sm flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border/50 px-4 py-3.5">
        <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg", iconClassName)}>
          <HeaderIcon className="h-4 w-4" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <p className="text-xs text-muted-foreground">
            {description ?? `${timeline.length} evento${timeline.length !== 1 ? "s" : ""}`}
          </p>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-px border-b border-border/50 bg-border/50">
        <div className="bg-card p-3">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Eventos</p>
          <p className="mt-0.5 text-xl font-bold text-foreground">{timeline.length}</p>
        </div>
        <div className="bg-card p-3">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Último</p>
          <p className="mt-0.5 text-sm font-semibold text-foreground line-clamp-1">{latestItem?.title ?? "—"}</p>
          <p className="text-[10px] text-muted-foreground">{latestItem ? formatDateTime(latestItem.timestamp) : "Sin registros"}</p>
        </div>
      </div>

      {/* Timeline */}
      <div className="flex-1 p-4">
        {timelineLoading && timeline.length === 0 ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : timeline.length > 0 ? (
          <ScrollArea className="h-105 pr-2">
            <div className="relative space-y-0 pl-5">
              {/* Vertical line */}
              <div className="absolute left-2.25 top-2 bottom-2 w-px bg-border" />

              {timeline.map((item) => (
                <div key={item.id} className={cn("relative pb-5 last:pb-0")}>
                  {/* Dot */}
                  <div className={cn("absolute -left-5 top-1.5 h-2.5 w-2.5 rounded-full ring-2 ring-card", getEventColor(item.title))} />

                  <div className="rounded-lg border border-border/40 bg-muted/20 px-3.5 py-3 hover:bg-muted/40 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-sm font-semibold text-foreground">{item.title}</p>
                          {item.isMock ? <Badge variant="outline" className="text-[10px] px-1.5 py-0">Mock</Badge> : null}
                        </div>
                        <p className="text-xs leading-relaxed text-muted-foreground">{item.description}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1 text-[10px] text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {formatDateTime(item.timestamp)}
                      </div>
                    </div>
                    {item.createdBy ? (
                      <p className="mt-1.5 text-[10px] text-muted-foreground">por {item.createdBy}</p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-muted-foreground text-center py-6">{emptyMessage}</p>
          </div>
        )}
      </div>
    </div>
  );
}
