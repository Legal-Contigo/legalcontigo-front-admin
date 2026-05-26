import { parseISO, isSameDay, format } from "date-fns";
import type { ApiGuard, ApiAvailability } from "@/shared/lib/api/types";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SchedulingCalendarProps {
  guards: ApiGuard[];
  availabilities: ApiAvailability[];
  isLoading?: boolean;
}

export type ViewMode = "week" | "day";

export interface GroupedGuard {
  guard: ApiGuard;
  column: number;
  totalColumns: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────

export const HOUR_HEIGHT = 60; // px per hour — slightly more compact
export const START_HOUR = 6;
export const END_HOUR = 23;
export const HOURS = Array.from(
  { length: END_HOUR - START_HOUR },
  (_, i) => START_HOUR + i,
);

// Richer colour palette with Tailwind classes for light/dark modes and raw hex for legacy inline styles
export const LAWYER_PALETTE = [
  { 
    bgClass: "bg-blue-500/10 hover:bg-blue-500/20 dark:bg-blue-500/20 dark:hover:bg-blue-500/30", 
    borderClass: "border-l-[3px] border-blue-500 dark:border-blue-400", 
    textClass: "text-blue-700 dark:text-blue-300", 
    ringFocusClass: "focus-visible:ring-blue-500 dark:focus-visible:ring-blue-400",
    borderHex: "#3b82f6", 
    label: "Azul" 
  },
  { 
    bgClass: "bg-emerald-500/10 hover:bg-emerald-500/20 dark:bg-emerald-500/20 dark:hover:bg-emerald-500/30", 
    borderClass: "border-l-[3px] border-emerald-500 dark:border-emerald-400", 
    textClass: "text-emerald-700 dark:text-emerald-300", 
    ringFocusClass: "focus-visible:ring-emerald-500 dark:focus-visible:ring-emerald-400",
    borderHex: "#10b981", 
    label: "Esmeralda" 
  },
  { 
    bgClass: "bg-violet-500/10 hover:bg-violet-500/20 dark:bg-violet-500/20 dark:hover:bg-violet-500/30", 
    borderClass: "border-l-[3px] border-violet-500 dark:border-violet-400", 
    textClass: "text-violet-700 dark:text-violet-300", 
    ringFocusClass: "focus-visible:ring-violet-500 dark:focus-visible:ring-violet-400",
    borderHex: "#8b5cf6", 
    label: "Violeta" 
  },
  { 
    bgClass: "bg-amber-500/10 hover:bg-amber-500/20 dark:bg-amber-500/20 dark:hover:bg-amber-500/30", 
    borderClass: "border-l-[3px] border-amber-500 dark:border-amber-400", 
    textClass: "text-amber-700 dark:text-amber-300", 
    ringFocusClass: "focus-visible:ring-amber-500 dark:focus-visible:ring-amber-400",
    borderHex: "#f59e0b", 
    label: "Ámbar" 
  },
  { 
    bgClass: "bg-red-500/10 hover:bg-red-500/20 dark:bg-red-500/20 dark:hover:bg-red-500/30", 
    borderClass: "border-l-[3px] border-red-500 dark:border-red-400", 
    textClass: "text-red-700 dark:text-red-300", 
    ringFocusClass: "focus-visible:ring-red-500 dark:focus-visible:ring-red-400",
    borderHex: "#ef4444", 
    label: "Rojo" 
  },
  { 
    bgClass: "bg-cyan-500/10 hover:bg-cyan-500/20 dark:bg-cyan-500/20 dark:hover:bg-cyan-500/30", 
    borderClass: "border-l-[3px] border-cyan-500 dark:border-cyan-400", 
    textClass: "text-cyan-700 dark:text-cyan-300", 
    ringFocusClass: "focus-visible:ring-cyan-500 dark:focus-visible:ring-cyan-400",
    borderHex: "#06b6d4", 
    label: "Cian" 
  },
  { 
    bgClass: "bg-fuchsia-500/10 hover:bg-fuchsia-500/20 dark:bg-fuchsia-500/20 dark:hover:bg-fuchsia-500/30", 
    borderClass: "border-l-[3px] border-fuchsia-500 dark:border-fuchsia-400", 
    textClass: "text-fuchsia-700 dark:text-fuchsia-300", 
    ringFocusClass: "focus-visible:ring-fuchsia-500 dark:focus-visible:ring-fuchsia-400",
    borderHex: "#d946ef", 
    label: "Fucsia" 
  },
  { 
    bgClass: "bg-lime-500/10 hover:bg-lime-500/20 dark:bg-lime-500/20 dark:hover:bg-lime-500/30", 
    borderClass: "border-l-[3px] border-lime-500 dark:border-lime-400", 
    textClass: "text-lime-700 dark:text-lime-300", 
    ringFocusClass: "focus-visible:ring-lime-500 dark:focus-visible:ring-lime-400",
    borderHex: "#84cc16", 
    label: "Lima" 
  },
] as const;

export type LawyerColor = (typeof LAWYER_PALETTE)[number];

// ─── Helper functions ─────────────────────────────────────────────────────────

export function getGuardPosition(guard: ApiGuard) {
  const since = parseISO(guard.since);
  const until = parseISO(guard.until);
  const startHour = since.getHours() + since.getMinutes() / 60;
  const endHour = until.getHours() + until.getMinutes() / 60;
  const top = (Math.max(startHour, START_HOUR) - START_HOUR) * HOUR_HEIGHT;
  const bottom = (Math.min(endHour, END_HOUR) - START_HOUR) * HOUR_HEIGHT;
  const height = Math.max(bottom - top, HOUR_HEIGHT * 0.5);
  return { top, height };
}

export function getGuardsForDay(guards: ApiGuard[], day: Date) {
  return guards.filter((g) => isSameDay(parseISO(g.since), day));
}

export function getGuardStatus(guard: ApiGuard): "active" | "past" | "upcoming" {
  const now = new Date();
  const since = parseISO(guard.since);
  const until = parseISO(guard.until);
  if (now >= since && now <= until) return "active";
  if (now > until) return "past";
  return "upcoming";
}

/** Count guards per day visible in current week */
export function getWeekGuardCounts(guards: ApiGuard[], weekDays: Date[]) {
  const counts = new Map<string, number>();
  for (const day of weekDays) {
    counts.set(day.toISOString(), getGuardsForDay(guards, day).length);
  }
  return counts;
}

// ─── Overlap grouping ─────────────────────────────────────────────────────────

export function groupOverlapping(guards: ApiGuard[]): GroupedGuard[] {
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
