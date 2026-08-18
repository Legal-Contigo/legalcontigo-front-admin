// Barrel export — API Layer
// Todas las funciones de acceso a datos del backend

export { apiClient, setApiSessionState, ApiError, registerUnauthorizedHandler } from "./client";
export { isApiError, getErrorMessage } from "./errors";
export type { ApiError as ApiErrorType, LaravelValidationPayload } from "./errors";

// Auth
export { login, verify, logout } from "./auth";

// Leads
export { createLead, getLeads } from "./leads";

// Cases
export {
  getCases,
  getClientCases,
  getClientCaseHistory,
  getCase,
  getCaseTimeline,
  createCase,
  updateCase,
  changeCaseStatus,
  assignCaseLawyer,
  getCasesStats,
  getCasesActivity,
  getLawyerCases,
  getLawyerCaseHistory,
} from "./cases";

// Clients
export { getClients, getClient, createClient, updateClient } from "./clients";

// Lawyers
export {
  getLawyers,
  createLawyer,
  updateLawyer,
  deleteLawyer,
} from "./lawyers";

// Guards
export { getGuards, createGuard, updateGuard, deleteGuard } from "./guards";

// Availabilities
export {
  getAvailabilities,
  createAvailability,
  updateAvailability,
  deleteAvailability,
} from "./availabilities";

// Subjects
export {
  getSubjects,
  getSubject,
  createSubject,
  updateSubject,
  deleteSubject,
} from "./subjects";

// Plans
export { getPlans, getPlan, createPlan, deletePlan } from "./plans";

// Subscriptions
export {
  getSubscriptions,
  getSubscription,
  getSubscriptionHistory,
  getSubscriptionHistoryDetail,
} from "./subscriptions";

// Users
export {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
} from "./users";

// Code Phone
export { getCodePhones } from "./code-phone";

// Banks
export { getBanks, getBank, createBank, updateBank, deleteBank } from "./banks";

// Accounts
export {
  getAccounts,
  getTreasuryStats,
  getAccount,
  createAccount,
  updateAccount,
  deleteAccount,
  getAccountCurrencyCode,
} from "./accounts";

// USDT Rate
export { getUsdtToday } from "./usdts";

// Payments
export {
  getPayments,
  getPayment,
  createPayment,
  updatePayment,
  deletePayment,
  validatePayment,
} from "./payments";

// Payment Methods
export {
  getPaymentMethods,
  getPaymentMethod,
  createPaymentMethod,
  updatePaymentMethod,
  deletePaymentMethod,
} from "./payment-methods";

// Invoices
export {
  getInvoices,
  getClientInvoices,
  getInvoice,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  calculateInvoice,
} from "./invoices";

// Estimates
export {
  getEstimates,
  getClientEstimates,
  getEstimate,
  getLawyerEstimates,
  createEstimate,
  updateEstimate,
  deleteEstimate,
  acceptEstimate,
} from "./estimates";

// Services
export { getServices, getService } from "./services";

// Activities
export {
  getActivities,
  getActivity,
  createActivity,
  updateActivity,
  deleteActivity,
} from "./activities";

// Movements (Tesorería)
export {
  getMovements,
  getMovement,
  createMovement,
  updateMovement,
  deleteMovement,
} from "./movements";

// Types
export type * from "./types";


