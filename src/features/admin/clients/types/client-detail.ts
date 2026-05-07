import type { CaseStatus, CaseSubject, Priority } from "@/shared/lib/types";
import type { ApiInvoice } from "@/shared/lib/api/types";

export type ClientPaymentStatus = "paid" | "pending" | "refunded";
export type ClientSubscriptionStatus = "activa" | "vencida" | "cancelada" | "pendiente";
export type ClientSubscriptionChange = "alta" | "renovacion" | "upgrade" | "downgrade";

export interface ClientPaymentMock {
  id: string;
  concept: string;
  amount: number;
  status: ClientPaymentStatus;
  paidAt: string;
  method: string;
  invoiceId: string;
}

export interface ClientCaseHistoryMock {
  id: string;
  caseId?: number | string;
  subject: CaseSubject;
  status: CaseStatus;
  priority: Priority;
  createdAt: string | null;
  updatedAt: string | null;
  lawyerName: string;
  summary: string;
}

export interface ClientSubscriptionSnapshotMock {
  id: string;
  planName: string;
  status: ClientSubscriptionStatus;
  startDate: string;
  endDate: string;
  amount: number;
  billingCycle: string;
  changeType?: ClientSubscriptionChange;
  invoiceId?: string;
}

export interface ClientDetailMockBundle {
  phone: string;
  code: string;
  address: string;
  assignedLawyer: string;
  notes: string;
  totalInvested: number;
  currentSubscription: ClientSubscriptionSnapshotMock | null;
  payments: ClientPaymentMock[];
  cases: ClientCaseHistoryMock[];
  subscriptionHistory: ClientSubscriptionSnapshotMock[];
}

export interface ClientInvoiceSummary {
  totalInvoices: number;
  totalBilled: number;
  pendingInvoices: number;
  latestInvoice: ApiInvoice | null;
}