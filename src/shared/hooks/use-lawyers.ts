"use client";

import { keepPreviousData, useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/query-keys";
import {
  getLawyers,
  getLawyer,
  getLawyerCaseHistory,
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
    placeholderData: keepPreviousData,
  });
}

export function useLawyerDetail(id: string | number) {
  return useQuery({
    queryKey: queryKeys.lawyers.detail(id),
    queryFn: () => getLawyer(id),
    enabled: Boolean(id),
  });
}

export function useLawyerCaseHistory(id: string | number) {
  return useQuery({
    queryKey: queryKeys.lawyers.caseHistory(id),
    queryFn: () => getLawyerCaseHistory(id),
    enabled: Boolean(id),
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
 * NOTA: PUT /lawyers/{id} devuelve 403 en el backend (no autorizado aún).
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

export function useDeleteLawyer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteLawyer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.lawyers.all });
    },
  });
}
