"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getLeads } from "@/shared/lib/api/leads";
import { queryKeys } from "@/shared/lib/query-keys";
import type { LeadsParams } from "@/shared/lib/api/types";

export function useLeads(params?: LeadsParams) {
  return useQuery({
    queryKey: queryKeys.leads.list(params),
    queryFn: () => getLeads(params),
    placeholderData: keepPreviousData,
  });
}
