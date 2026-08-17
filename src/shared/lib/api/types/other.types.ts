import type { PaginationParams } from "./common.types";
import type { ApiUser } from "./users.types";

// ─── Leads ────────────────────────────────────────────────────────────────────
export interface CreateLeadRequest {
  full_name: string;
  email?: string | null;
  phone?: string | null;
}

export interface ApiLead {
  id: number;
  full_name: string;
  email: string | null;
  phone: string | null;
  is_valid: boolean;
  created_at: string | null;
}

export interface LeadsParams extends PaginationParams {
  is_valid?: boolean;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  data: {
    token: string;
    user: ApiUser;
  };
  message: string;
}

export interface VerifyResponse {
  data: ApiUser;
  message: string;
}

// ─── Guards ───────────────────────────────────────────────────────────────────
export interface ApiGuard {
  id: number;
  lawyer_id: number;
  lawyer_name?: string;
  since: string;
  until: string;
  [key: string]: unknown;
}

export interface CreateGuardRequest {
  lawyer_id: number;
  since: string;
  until: string;
}

export interface GuardsParams extends PaginationParams {
  all?: number;
}

// ─── Availabilities ───────────────────────────────────────────────────────────
export interface ApiAvailability {
  id: string;
  name: string;
  since: string;
  until: string;
  description: string;
}

export interface CreateAvailabilityRequest {
  name: string;
  since: string;
  until: string;
  description?: string | null;
}

// ─── Subjects ─────────────────────────────────────────────────────────────────
export interface ApiSubject {
  id: string;
  name: string;
}

export interface CreateSubjectRequest {
  name: string;
}

export interface UpdateSubjectRequest {
  name: string;
}

export interface SubjectsParams {
  search?: string;
  remove_pagination?: 0 | 1;
}

// ─── Plans ────────────────────────────────────────────────────────────────────
export interface ApiPlan {
  id: string;
  name: string;
  price: string;
  duration: string;
  minutes_limit?: number;
}

export interface CreatePlanRequest {
  name: string;
  price: number;
  duration: number;
  minutes_limit?: number;
}

export interface UpdatePlanRequest {
  name?: string;
  price?: number;
  duration?: number;
  minutes_limit?: number;
}

// ─── Subscriptions ────────────────────────────────────────────────────────────
export interface ApiSubscription {
  id: number | null;
  client: string | null;
  plan: string | null;
  start_date: string | null;
  end_date: string | null;
  status: number | string | null;
}

export interface ApiSubscriptionHistory {
  id: number | null;
  client: string | null;
  subscription_id: number | null;
  plan: string | null;
  invoice_id: number | null;
  type_change: string | null;
  amount: string | null;
  change_date: string | null;
  since_date: string | null;
  until_date: string | null;
}

export interface SubscriptionHistoryParams extends PaginationParams {
  client?: string | number;
}

// ─── Actividades ─────────────────────────────────────────────────────────────
export interface ApiActivity {
  id: number | string;
  actividad: string;
  type?: string | null;
  created_by?: string | { id: number; name: string } | null;
  created_at: string;
  updated_at?: string;
}

export interface CreateActivityRequestApi {
  actividad: string;
  type?: string;
}

export interface UpdateActivityRequestApi {
  actividad?: string;
  type?: string;
}

export interface ActivitiesListParams {
  search?: string;
  type?: string;
  created_by?: number;
  created_at?: string;
}

// ─── Code Phone ───────────────────────────────────────────────────────────────
export interface CodePhoneResponse {
  data: {
    movistar: string[];
    digitel: string[];
    movilnet: string[];
  };
  message: string;
}

// ─── Taxes ────────────────────────────────────────────────────────────────────
export interface ApiTax {
  id: number;
  name: string;
  percentage: number;
  is_active: boolean;
}

// ─── Dollar Rate ──────────────────────────────────────────────────────────────
export interface ApiDollarRate {
  id: number;
  dollar: number;
  date: string;
}

// ─── Servicios ────────────────────────────────────────────────────────────────
export interface ApiService {
  id: number;
  name: string;
  price?: number | string | null;
  description?: string | null;
  is_active?: boolean;
}

export interface CreateServiceRequest {
  name: string;
  price?: number;
  description?: string | null;
}

export interface UpdateServiceRequest {
  name?: string;
  price?: number;
  description?: string | null;
}

export interface ServicesParams extends PaginationParams {
  search?: string;
}
