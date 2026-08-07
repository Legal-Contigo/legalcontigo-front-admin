"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createActivity,
  deleteActivity,
  getActivities,
  updateActivity,
} from "@/shared/lib/api/activities";
import { queryKeys } from "@/shared/lib/query-keys";
import type {
  ActivitiesListParams,
  ApiActivity,
  CreateActivityRequestApi,
  UpdateActivityRequestApi,
} from "@/shared/lib/api/types";

export function useActivities(params?: ActivitiesListParams) {
  return useQuery<ApiActivity[]>({
    queryKey: queryKeys.activities.list(params),
    queryFn: async (): Promise<ApiActivity[]> => {
      const res = await getActivities(params);
      if ("data" in res && Array.isArray(res.data)) {
        return res.data as ApiActivity[];
      }
      if (res && "data" in res && res.data && typeof res.data === "object" && "data" in res.data) {
        return (res.data as { data: ApiActivity[] }).data;
      }
      return [];
    },
  });
}

export function useCreateActivity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateActivityRequestApi) => createActivity(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.activities.all });
    },
  });
}

export function useUpdateActivity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string | number; data: UpdateActivityRequestApi }) =>
      updateActivity(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.activities.all });
    },
  });
}

export function useDeleteActivity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string | number) => deleteActivity(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.activities.all });
    },
  });
}
