"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/query-keys";
import {
  getGuards,
  createGuard,
  updateGuard,
  deleteGuard,
} from "@/shared/lib/api/guards";
import type { GuardsParams, CreateGuardRequest } from "@/shared/lib/api/types";

// ─── Queries ──────────────────────────────────────────────────────────────────

export function useGuards(params?: GuardsParams) {
  return useQuery({
    queryKey: queryKeys.guards.list(params),
    queryFn: () => getGuards(params),
  });
}

// ─── Mutations ────────────────────────────────────────────────────────────────

export function useCreateGuard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateGuardRequest) => createGuard(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.guards.all });
    },
  });
}

/**
 * MOCK — El backend aún no implementa PUT /guards/:id
 */
export function useUpdateGuard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<CreateGuardRequest>;
    }) => updateGuard(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.guards.all });
    },
  });
}

/**
 * MOCK — El backend aún no implementa DELETE /guards/:id
 */
export function useDeleteGuard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteGuard(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.guards.all });
    },
  });
}
