"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/query-keys";
import {
  getSubscriptions,
  getSubscriptionHistory,
} from "@/shared/lib/api/subscriptions";
import type { PaginationParams, SubscriptionHistoryParams } from "@/shared/lib/api/types";

// ─── Queries ──────────────────────────────────────────────────────────────────

export function useSubscriptions(params?: PaginationParams) {
  return useQuery({
    queryKey: queryKeys.subscriptions.list(params),
    queryFn: () => getSubscriptions(params),
  });
}

export function useSubscriptionHistory(params?: SubscriptionHistoryParams) {
  return useQuery({
    queryKey: queryKeys.subscriptionHistory.list(params),
    queryFn: () => getSubscriptionHistory(params),
  });
}
