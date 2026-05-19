/**
 * Hook que combina la API real de abogados + guardias para generar
 * opciones de selección con estado de guardia en tiempo real.
 *
 * Cuando las APIs de casos estén listas, este hook seguirá siendo útil
 * para los selects de asignación.
 */
"use client";

import { useMemo } from "react";
import { useLawyers } from "@/shared/hooks/use-lawyers";
import { useGuards } from "@/shared/hooks/use-guards";
import type { ApiLawyer, ApiGuard, PaginationParams } from "@/shared/lib/api/types";

// ─── Tipo unificado para selects de asignación ───────────────────────────────

export interface LawyerOption {
  id: string;
  userId?: string;
  backendLawyerId?: string;
  name: string;
  email: string;
  identification: string;
  isOnDuty: boolean;
  /** Guardia activa (si aplica) */
  activeGuard?: { since: string; until: string };
}

// ─── Helper: determinar si una guardia está activa ahora ──────────────────────

function isGuardActive(guard: ApiGuard): boolean {
  const now = new Date();
  const since = new Date(guard.since);
  const until = new Date(guard.until);
  return now >= since && now <= until;
}

// ─── Helper: construir nombre completo ────────────────────────────────────────

function buildFullName(lawyer: ApiLawyer): string {
  const parts = [
    lawyer.name,
    lawyer.second_name,
    lawyer.last_name,
    lawyer.second_last_name,
  ].filter(Boolean);
  return parts.join(" ");
}

// ─── Hook principal ───────────────────────────────────────────────────────────

export function useApiLawyerOptions(params?: PaginationParams) {
  const {
    data: lawyersResponse,
    isLoading: lawyersLoading,
    error: lawyersError,
  } = useLawyers({ per_page: 100, ...params });

  const {
    data: guardsResponse,
    isLoading: guardsLoading,
    error: guardsError,
  } = useGuards({ all: 1 });

  const lawyers: LawyerOption[] = useMemo(() => {
    if (!lawyersResponse?.data) return [];

    const activeGuardsMap = new Map<number, ApiGuard>();
    if (guardsResponse?.data) {
      for (const guard of guardsResponse.data) {
        if (isGuardActive(guard)) {
          activeGuardsMap.set(guard.lawyer_id, guard);
        }
      }
    }

    return lawyersResponse.data.map((lawyer) => {
      const backendLawyerId = lawyer.lawyers_id ?? lawyer.lawyer_id ?? undefined;
      const canonicalLawyerId = backendLawyerId ? String(backendLawyerId) : String(lawyer.id);
      const activeGuard = activeGuardsMap.get(Number(canonicalLawyerId));

      return {
        id: canonicalLawyerId,
        userId: String(lawyer.id),
        backendLawyerId: backendLawyerId ? String(backendLawyerId) : undefined,
        name: buildFullName(lawyer),
        email: lawyer.email,
        identification: lawyer.identification,
        isOnDuty: !!activeGuard,
        activeGuard: activeGuard
          ? { since: activeGuard.since, until: activeGuard.until }
          : undefined,
      };
    });
  }, [lawyersResponse, guardsResponse]);

  const onDutyLawyers = useMemo(
    () => lawyers.filter((l) => l.isOnDuty),
    [lawyers]
  );

  const offDutyLawyers = useMemo(
    () => lawyers.filter((l) => !l.isOnDuty),
    [lawyers]
  );

  return {
    lawyers,
    onDutyLawyers,
    offDutyLawyers,
    isLoading: lawyersLoading || guardsLoading,
    error: lawyersError || guardsError,
    /** Buscar abogado por ID */
    getLawyerById: (id: string) => lawyers.find((l) => l.id === id || l.userId === id || l.backendLawyerId === id),
  };
}
