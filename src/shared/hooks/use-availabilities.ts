"use client";

import { keepPreviousData, useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/query-keys";
import {
  getAvailabilities,
  createAvailability,
  updateAvailability,
  deleteAvailability,
} from "@/shared/lib/api/availabilities";
import type {
  PaginationParams,
  CreateAvailabilityRequest,
} from "@/shared/lib/api/types";

// ─── Queries ──────────────────────────────────────────────────────────────────

export function useAvailabilities(params?: PaginationParams) {
  return useQuery({
    queryKey: queryKeys.availabilities.list(params),
    queryFn: () => getAvailabilities(params),
    placeholderData: keepPreviousData,
  });
}

// ─── Mutations ────────────────────────────────────────────────────────────────

export function useCreateAvailability() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAvailabilityRequest) => createAvailability(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.availabilities.all,
      });
    },
  });
}

/**
 * NOTA: El backend NO soporta PUT /availabilities/:id.
 * Se mantiene como mock hasta que se implemente.
 */
export function useUpdateAvailability() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<CreateAvailabilityRequest>;
    }) => updateAvailability(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.availabilities.all,
      });
    },
  });
}

export function useDeleteAvailability() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteAvailability(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.availabilities.all,
      });
    },
  });
}
