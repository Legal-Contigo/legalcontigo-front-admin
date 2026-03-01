// Barrel export — API Layer
// Todas las funciones de acceso a datos del backend

export { apiClient, setApiToken, getApiToken, ApiError } from "./client";
export type { ApiError as ApiErrorType } from "./client";

// Auth
export { login, verify, logout } from "./auth";

// Clients
export { getClients, createClient, updateClient } from "./clients";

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
export { getSubjects } from "./subjects";

// Code Phone
export { getCodePhones } from "./code-phone";

// Types
export type * from "./types";
