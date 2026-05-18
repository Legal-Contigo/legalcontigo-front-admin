"use client";

import { keepPreviousData, useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/query-keys";
import {
  getBanks,
  getBank,
  createBank,
  updateBank,
  deleteBank,
} from "@/shared/lib/api/banks";
import type {
  BanksParams,
  CreateBankRequest,
  UpdateBankRequest,
} from "@/shared/lib/api/types";

// ─── Queries ──────────────────────────────────────────────────────────────────

export function useBanksList(params?: BanksParams) {
  return useQuery({
    queryKey: queryKeys.banks.list(params),
    queryFn: () => getBanks(params),
    placeholderData: keepPreviousData,
  });
}

export function useBankDetail(id: string | number) {
  return useQuery({
    queryKey: queryKeys.banks.detail(id),
    queryFn: () => getBank(id),
    enabled: !!id,
  });
}

// ─── Mutations ────────────────────────────────────────────────────────────────

export function useCreateBank() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateBankRequest) => createBank(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.banks.all });
    },
  });
}

export function useUpdateBank() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string | number; data: UpdateBankRequest }) =>
      updateBank(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.banks.all });
    },
  });
}

export function useDeleteBank() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string | number) => deleteBank(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.banks.all });
    },
  });
}
