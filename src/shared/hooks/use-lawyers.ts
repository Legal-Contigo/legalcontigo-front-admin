"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/query-keys";
import {
  getLawyers,
  createLawyer,
  updateLawyer,
  deleteLawyer,
} from "@/shared/lib/api/lawyers";
import type {
  PaginationParams,
  CreateLawyerRequest,
} from "@/shared/lib/api/types";

// ─── Queries ──────────────────────────────────────────────────────────────────

export function useLawyers(params?: PaginationParams) {
  return useQuery({
    queryKey: queryKeys.lawyers.list(params),
    queryFn: () => getLawyers(params),
  });
}

// ─── Mutations ────────────────────────────────────────────────────────────────

export function useCreateLawyer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateLawyerRequest) => createLawyer(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.lawyers.all });
    },
  });
}

/**
 * MOCK — El backend aún no implementa PUT /lawyers/:id
 * Este hook usa la función mock de updateLawyer.
 */
export function useUpdateLawyer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<CreateLawyerRequest>;
    }) => updateLawyer(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.lawyers.all });
    },
  });
}

/**
 * MOCK — El backend aún no implementa DELETE /lawyers/:id
 * Este hook usa la función mock de deleteLawyer.
 */
export function useDeleteLawyer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteLawyer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.lawyers.all });
    },
  });
}
