"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/query-keys";
import {
  getEstimates,
  getEstimate,
  createEstimate,
  updateEstimate,
  deleteEstimate,
  acceptEstimate,
} from "@/shared/lib/api/estimates";
import type {
  EstimatesParams,
  CreateEstimateRequest,
} from "@/shared/lib/api/types";

export function useEstimatesList(params?: EstimatesParams) {
  return useQuery({
    queryKey: queryKeys.estimates.list(params),
    queryFn: () => getEstimates(params),
  });
}

export function useEstimateDetail(id: string | number) {
  return useQuery({
    queryKey: queryKeys.estimates.detail(id),
    queryFn: () => getEstimate(id),
    enabled: !!id,
  });
}

export function useCreateEstimate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateEstimateRequest) => createEstimate(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.estimates.all });
    },
  });
}

export function useUpdateEstimate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string | number; data: Partial<CreateEstimateRequest> }) =>
      updateEstimate(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.estimates.all });
    },
  });
}

export function useDeleteEstimate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string | number) => deleteEstimate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.estimates.all });
    },
  });
}

export function useAcceptEstimate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string | number) => acceptEstimate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.estimates.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.cases.all });
    },
  });
}
