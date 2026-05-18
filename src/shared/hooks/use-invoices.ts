"use client";

import { keepPreviousData, useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/query-keys";
import {
  getInvoices,
  getClientInvoices,
  getInvoice,
  createInvoice,
  addInvoicePayment,
  updateInvoice,
  deleteInvoice,
  calculateInvoice,
} from "@/shared/lib/api/invoices";
import type {
  InvoicesParams,
  AddInvoicePaymentRequest,
  CreateInvoiceRequest,
  UpdateInvoiceRequest,
  CalculateInvoiceRequest,
} from "@/shared/lib/api/types";

export function useInvoicesList(params?: InvoicesParams) {
  return useQuery({
    queryKey: queryKeys.invoices.list(params),
    queryFn: () => getInvoices(params),
    placeholderData: keepPreviousData,
  });
}

export function useClientInvoicesList(params?: { page?: number; per_page?: number }) {
  return useQuery({
    queryKey: queryKeys.client.billing.invoices(params),
    queryFn: () => getClientInvoices(params),
    placeholderData: keepPreviousData,
  });
}

export function useInvoiceDetail(id: string | number) {
  return useQuery({
    queryKey: queryKeys.invoices.detail(id),
    queryFn: () => getInvoice(id),
    enabled: !!id,
  });
}

export function useCreateInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateInvoiceRequest) => createInvoice(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all });
    },
  });
}

export function useAddInvoicePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string | number; data: AddInvoicePaymentRequest }) =>
      addInvoicePayment(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.invoices.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.payments.all });
    },
  });
}

export function useUpdateInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string | number; data: UpdateInvoiceRequest }) =>
      updateInvoice(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all });
    },
  });
}

export function useDeleteInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string | number) => deleteInvoice(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all });
    },
  });
}

export function useCalculateInvoice() {
  return useMutation({
    mutationFn: (data: CalculateInvoiceRequest) => calculateInvoice(data),
  });
}
