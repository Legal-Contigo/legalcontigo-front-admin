// Query Key Factories para TanStack Query
// Patrón recomendado por TanStack para gestión de cache keys
// https://tanstack.com/query/latest/docs/framework/react/guides/query-keys

import type {
  ClientsParams,
  GuardsParams,
  PaginationParams,
  SubjectsParams,
} from "@/shared/lib/api/types";

export const queryKeys = {
  // ─── Auth ─────────────────────────────────────────────────
  auth: {
    all: ["auth"] as const,
    verify: () => [...queryKeys.auth.all, "verify"] as const,
  },

  // ─── Clients ──────────────────────────────────────────────
  clients: {
    all: ["clients"] as const,
    lists: () => [...queryKeys.clients.all, "list"] as const,
    list: (params?: ClientsParams) =>
      [...queryKeys.clients.lists(), params ?? {}] as const,
    detail: (id: string | number) =>
      [...queryKeys.clients.all, "detail", id] as const,
  },

  // ─── Lawyers ──────────────────────────────────────────────
  lawyers: {
    all: ["lawyers"] as const,
    lists: () => [...queryKeys.lawyers.all, "list"] as const,
    list: (params?: PaginationParams) =>
      [...queryKeys.lawyers.lists(), params ?? {}] as const,
    detail: (id: string | number) =>
      [...queryKeys.lawyers.all, "detail", id] as const,
  },

  // ─── Guards ───────────────────────────────────────────────
  guards: {
    all: ["guards"] as const,
    lists: () => [...queryKeys.guards.all, "list"] as const,
    list: (params?: GuardsParams) =>
      [...queryKeys.guards.lists(), params ?? {}] as const,
    detail: (id: string | number) =>
      [...queryKeys.guards.all, "detail", id] as const,
  },

  // ─── Availabilities ───────────────────────────────────────
  availabilities: {
    all: ["availabilities"] as const,
    lists: () => [...queryKeys.availabilities.all, "list"] as const,
    list: (params?: PaginationParams) =>
      [...queryKeys.availabilities.lists(), params ?? {}] as const,
    detail: (id: string | number) =>
      [...queryKeys.availabilities.all, "detail", id] as const,
  },

  // ─── Subjects ─────────────────────────────────────────────
  subjects: {
    all: ["subjects"] as const,
    lists: () => [...queryKeys.subjects.all, "list"] as const,
    list: (params?: SubjectsParams) =>
      [...queryKeys.subjects.lists(), params ?? {}] as const,
  },

  // ─── Code Phones ──────────────────────────────────────────
  codePhones: {
    all: ["codePhones"] as const,
    list: () => [...queryKeys.codePhones.all, "list"] as const,
  },
} as const;
