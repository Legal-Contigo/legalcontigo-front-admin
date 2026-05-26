"use client";

import { Layers } from "lucide-react";
import type { ApiGuard } from "@/shared/lib/api/types";
import type { LawyerColor } from "./scheduling-calendar-helpers";

interface LawyerLegendProps {
  colorMap: Map<number, { name: string; color: LawyerColor }>;
  guards: ApiGuard[];
}

export function LawyerLegend({ colorMap, guards }: LawyerLegendProps) {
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
              style={{ backgroundColor: color.borderHex }}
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
