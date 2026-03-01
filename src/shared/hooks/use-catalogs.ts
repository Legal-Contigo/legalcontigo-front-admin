"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/query-keys";
import { getSubjects } from "@/shared/lib/api/subjects";
import { getCodePhones } from "@/shared/lib/api/code-phone";
import type { SubjectsParams } from "@/shared/lib/api/types";

// ─── Subjects ─────────────────────────────────────────────────────────────────

export function useSubjects(params?: SubjectsParams) {
  return useQuery({
    queryKey: queryKeys.subjects.list(params),
    queryFn: () => getSubjects(params),
    // Los subjects rara vez cambian — cache largo
    staleTime: 10 * 60 * 1000,
  });
}

// ─── Code Phones ──────────────────────────────────────────────────────────────

export function useCodePhones() {
  return useQuery({
    queryKey: queryKeys.codePhones.list(),
    queryFn: () => getCodePhones(),
    // Los código de teléfono son estáticos
    staleTime: Infinity,
  });
}
