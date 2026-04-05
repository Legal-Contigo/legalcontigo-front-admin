"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/query-keys";
import { getServices } from "@/shared/lib/api/services";
import type { ServicesParams } from "@/shared/lib/api/types";

export function useServicesList(params?: ServicesParams) {
  return useQuery({
    queryKey: queryKeys.services.list(params),
    queryFn: () => getServices(params),
  });
}
