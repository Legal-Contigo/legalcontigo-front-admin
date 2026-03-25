import { apiClient } from "./client";
import type {
  PaginatedResponse,
  ApiSubscription,
  ApiSubscriptionHistory,
  PaginationParams,
  SubscriptionHistoryParams,
} from "./types";

export async function getSubscriptions(
  params?: PaginationParams,
): Promise<PaginatedResponse<ApiSubscription>> {
  return apiClient.get<PaginatedResponse<ApiSubscription>>(
    "/subscriptions",
    params as Record<string, unknown>,
  );
}

export async function getSubscription(
  id: string,
): Promise<{ data: ApiSubscription; message: string }> {
  return apiClient.get<{ data: ApiSubscription; message: string }>(
    `/subscriptions/${id}`,
  );
}

export async function getSubscriptionHistory(
  params?: SubscriptionHistoryParams,
): Promise<PaginatedResponse<ApiSubscriptionHistory>> {
  return apiClient.get<PaginatedResponse<ApiSubscriptionHistory>>(
    "/subscriptionHistory",
    params as Record<string, unknown>,
  );
}

export async function getSubscriptionHistoryDetail(
  id: number,
): Promise<{ data: ApiSubscriptionHistory; message: string }> {
  return apiClient.get<{ data: ApiSubscriptionHistory; message: string }>(
    `/subscriptionHistory/${id}`,
  );
}
