// Query Key Factories para TanStack Query
// Patrón recomendado por TanStack para gestión de cache keys
// https://tanstack.com/query/latest/docs/framework/react/guides/query-keys

import type {
  CaseActivityParams,
  CasesListParams,
  ClientsParams,
  GuardsParams,
  LeadsParams,
  PaginationParams,
  SubjectsParams,
  UsersParams,
  BanksParams,
  AccountsParams,
  PaymentsParams,
  PaymentMethodsParams,
  InvoicesParams,
  EstimatesParams,
  ServicesParams,
  SubCasesListParams,
  ActivitiesListParams,
} from "@/shared/lib/api/types";

export const queryKeys = {
  // ─── Auth ─────────────────────────────────────────────────
  auth: {
    all: ["auth"] as const,
    verify: () => [...queryKeys.auth.all, "verify"] as const,
  },

  // ─── Client Portal ────────────────────────────────────────
  client: {
    all: ["client"] as const,
    cases: {
      all: ["client", "cases"] as const,
      list: (params?: PaginationParams) =>
        [...queryKeys.client.cases.all, "list", params ?? {}] as const,
      history: (params?: PaginationParams) =>
        [...queryKeys.client.cases.all, "history", params ?? {}] as const,
    },
    billing: {
      all: ["client", "billing"] as const,
      estimates: (params?: PaginationParams) =>
        [...queryKeys.client.billing.all, "estimates", params ?? {}] as const,
      invoices: (params?: PaginationParams) =>
        [...queryKeys.client.billing.all, "invoices", params ?? {}] as const,
    },
    account: {
      stats: () => [...queryKeys.client.all, "account", "stats"] as const,
    },
  },

  // ─── Lawyer Portal ───────────────────────────────────────
  lawyer: {
    all: ["lawyer"] as const,
    cases: {
      all: ["lawyer", "cases"] as const,
      list: (params?: PaginationParams) =>
        [...queryKeys.lawyer.cases.all, "list", params ?? {}] as const,
      history: (params?: PaginationParams) =>
        [...queryKeys.lawyer.cases.all, "history", params ?? {}] as const,
    },
    billing: {
      all: ["lawyer", "billing"] as const,
      estimates: (params?: PaginationParams) =>
        [...queryKeys.lawyer.billing.all, "estimates", params ?? {}] as const,
    },
  },

  // ─── Cases ────────────────────────────────────────────────
  cases: {
    all: ["cases"] as const,
    lists: () => [...queryKeys.cases.all, "list"] as const,
    list: (params?: CasesListParams) =>
      [...queryKeys.cases.lists(), params ?? {}] as const,
    detail: (id: string | number) => [...queryKeys.cases.all, "detail", id] as const,
    timeline: (id: string | number) => [...queryKeys.cases.all, "timeline", id] as const,
    lawyerHistory: (id: string | number) => [...queryKeys.cases.all, "lawyerHistory", id] as const,
    stats: () => [...queryKeys.cases.all, "stats"] as const,
    activity: (params?: CaseActivityParams) =>
      [...queryKeys.cases.all, "activity", params ?? {}] as const,
  },

  // ─── Sub Cases ───────────────────────────────────────────
  subCases: {
    all: ["subCases"] as const,
    lists: () => [...queryKeys.subCases.all, "list"] as const,
    list: (params?: SubCasesListParams) =>
      [...queryKeys.subCases.lists(), params ?? {}] as const,
    detail: (id: string | number) => [...queryKeys.subCases.all, "detail", id] as const,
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

  // ─── Leads ────────────────────────────────────────────────
  leads: {
    all: ["leads"] as const,
    lists: () => [...queryKeys.leads.all, "list"] as const,
    list: (params?: LeadsParams) =>
      [...queryKeys.leads.lists(), params ?? {}] as const,
    detail: (id: string | number) =>
      [...queryKeys.leads.all, "detail", id] as const,
  },

  // ─── Lawyers ──────────────────────────────────────────────
  lawyers: {
    all: ["lawyers"] as const,
    lists: () => [...queryKeys.lawyers.all, "list"] as const,
    list: (params?: PaginationParams) =>
      [...queryKeys.lawyers.lists(), params ?? {}] as const,
    detail: (id: string | number) =>
      [...queryKeys.lawyers.all, "detail", id] as const,
    caseHistory: (id: string | number) =>
      [...queryKeys.lawyers.all, "case-history", id] as const,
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
    detail: (id: string | number) =>
      [...queryKeys.subjects.all, "detail", id] as const,
  },

  // ─── Plans ────────────────────────────────────────────────
  plans: {
    all: ["plans"] as const,
    lists: () => [...queryKeys.plans.all, "list"] as const,
    list: (params?: PaginationParams) =>
      [...queryKeys.plans.lists(), params ?? {}] as const,
    detail: (id: string | number) =>
      [...queryKeys.plans.all, "detail", id] as const,
  },

  // ─── Subscriptions ────────────────────────────────────────
  subscriptions: {
    all: ["subscriptions"] as const,
    lists: () => [...queryKeys.subscriptions.all, "list"] as const,
    list: (params?: PaginationParams) =>
      [...queryKeys.subscriptions.lists(), params ?? {}] as const,
    detail: (id: string | number) =>
      [...queryKeys.subscriptions.all, "detail", id] as const,
  },

  // ─── Subscription History ─────────────────────────────────
  subscriptionHistory: {
    all: ["subscriptionHistory"] as const,
    lists: () => [...queryKeys.subscriptionHistory.all, "list"] as const,
    list: (params?: PaginationParams) =>
      [...queryKeys.subscriptionHistory.lists(), params ?? {}] as const,
    detail: (id: string | number) =>
      [...queryKeys.subscriptionHistory.all, "detail", id] as const,
  },

  // ─── Users ────────────────────────────────────────────────
  users: {
    all: ["users"] as const,
    lists: () => [...queryKeys.users.all, "list"] as const,
    list: (params?: UsersParams) =>
      [...queryKeys.users.lists(), params ?? {}] as const,
    detail: (id: string | number) =>
      [...queryKeys.users.all, "detail", id] as const,
  },

  // ─── Code Phones ──────────────────────────────────────────
  codePhones: {
    all: ["codePhones"] as const,
    list: () => [...queryKeys.codePhones.all, "list"] as const,
  },

  // ─── Banks ────────────────────────────────────────────────
  banks: {
    all: ["banks"] as const,
    lists: () => [...queryKeys.banks.all, "list"] as const,
    list: (params?: BanksParams) =>
      [...queryKeys.banks.lists(), params ?? {}] as const,
    detail: (id: string | number) =>
      [...queryKeys.banks.all, "detail", id] as const,
  },

  // ─── Accounts ─────────────────────────────────────────────
  accounts: {
    all: ["accounts"] as const,
    lists: () => [...queryKeys.accounts.all, "list"] as const,
    list: (params?: AccountsParams) =>
      [...queryKeys.accounts.lists(), params ?? {}] as const,
    detail: (id: string | number) =>
      [...queryKeys.accounts.all, "detail", id] as const,
  },

  // ─── Payments ─────────────────────────────────────────────
  payments: {
    all: ["payments"] as const,
    lists: () => [...queryKeys.payments.all, "list"] as const,
    list: (params?: PaymentsParams) =>
      [...queryKeys.payments.lists(), params ?? {}] as const,
    detail: (id: string | number) =>
      [...queryKeys.payments.all, "detail", id] as const,
  },

  // ─── Payment Methods ──────────────────────────────────────
  paymentMethods: {
    all: ["paymentMethods"] as const,
    lists: () => [...queryKeys.paymentMethods.all, "list"] as const,
    list: (params?: PaymentMethodsParams) =>
      [...queryKeys.paymentMethods.lists(), params ?? {}] as const,
    detail: (id: string | number) =>
      [...queryKeys.paymentMethods.all, "detail", id] as const,
  },

  // ─── Invoices ─────────────────────────────────────────────
  invoices: {
    all: ["invoices"] as const,
    lists: () => [...queryKeys.invoices.all, "list"] as const,
    list: (params?: InvoicesParams) =>
      [...queryKeys.invoices.lists(), params ?? {}] as const,
    detail: (id: string | number) =>
      [...queryKeys.invoices.all, "detail", id] as const,
  },

  // ─── Estimates ────────────────────────────────────────────
  estimates: {
    all: ["estimates"] as const,
    lists: () => [...queryKeys.estimates.all, "list"] as const,
    list: (params?: EstimatesParams) =>
      [...queryKeys.estimates.lists(), params ?? {}] as const,
    detail: (id: string | number) =>
      [...queryKeys.estimates.all, "detail", id] as const,
  },

  // ─── Services ─────────────────────────────────────────────
  services: {
    all: ["services"] as const,
    lists: () => [...queryKeys.services.all, "list"] as const,
    list: (params?: ServicesParams) =>
      [...queryKeys.services.lists(), params ?? {}] as const,
    detail: (id: string | number) =>
      [...queryKeys.services.all, "detail", id] as const,
  },
  // ─── Activities ───────────────────────────────────────────
  activities: {
    all: ["activities"] as const,
    lists: () => [...queryKeys.activities.all, "list"] as const,
    list: (params?: ActivitiesListParams) =>
      [...queryKeys.activities.lists(), params ?? {}] as const,
    detail: (id: string | number) =>
      [...queryKeys.activities.all, "detail", id] as const,
  },
} as const;

