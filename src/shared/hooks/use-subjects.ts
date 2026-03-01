"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/query-keys";
import {
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
} from "@/shared/lib/api/subjects";
import type {
  SubjectsParams,
  CreateSubjectRequest,
  UpdateSubjectRequest,
} from "@/shared/lib/api/types";

// ─── Queries ──────────────────────────────────────────────────────────────────

export function useSubjectsList(params?: SubjectsParams) {
  return useQuery({
    queryKey: queryKeys.subjects.list(params),
    queryFn: () => getSubjects(params),
  });
}

// ─── Mutations ────────────────────────────────────────────────────────────────

export function useCreateSubject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateSubjectRequest) => createSubject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.subjects.all });
    },
  });
}

export function useUpdateSubject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateSubjectRequest }) =>
      updateSubject(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.subjects.all });
    },
  });
}

export function useDeleteSubject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteSubject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.subjects.all });
    },
  });
}
