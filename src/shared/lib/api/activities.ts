import { apiClient } from "./client";
import type {
  ActivitiesListParams,
  ApiActivity,
  CreateActivityRequestApi,
  PaginatedResponse,
  UpdateActivityRequestApi,
} from "./types";

export async function getActivities(
  params?: ActivitiesListParams,
): Promise<PaginatedResponse<ApiActivity> | { data: ApiActivity[] }> {
  return apiClient.get<PaginatedResponse<ApiActivity> | { data: ApiActivity[] }>(
    "/activities",
    params as Record<string, unknown>,
  );
}

export async function getActivity(id: string | number): Promise<{ data: ApiActivity }> {
  return apiClient.get<{ data: ApiActivity }>(`/activities/${id}`);
}

export async function createActivity(
  data: CreateActivityRequestApi,
): Promise<{ data: ApiActivity; message?: string }> {
  return apiClient.post<{ data: ApiActivity; message?: string }>("/activities", data);
}

export async function updateActivity(
  id: string | number,
  data: UpdateActivityRequestApi,
): Promise<{ data: ApiActivity; message?: string }> {
  return apiClient.put<{ data: ApiActivity; message?: string }>(`/activities/${id}`, data);
}

export async function deleteActivity(id: string | number): Promise<{ message?: string }> {
  return apiClient.delete<{ message?: string }>(`/activities/${id}`);
}
