// API Types — Respuestas del backend Laravel

// ─── Respuesta paginada estándar de Laravel ───────────────────────────────────
export interface PaginatedResponse<T> {
  current_page: number;
  data: T[];
  first_page_url: string | null;
  from: number | null;
  last_page: number;
  last_page_url: string | null;
  links: PaginationLink[];
  next_page_url: string | null;
  path: string | null;
  per_page: number;
  prev_page_url: string | null;
  to: number | null;
  total: number;
}

export interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

// ─── Respuesta genérica de mutación ───────────────────────────────────────────
export interface MutationResponse {
  data: string;
  message: string | null;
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

export interface ApiUser {
  id: number;
  name: string;
  email: string;
  role: string;
  [key: string]: unknown;
}

// ─── Cases ───────────────────────────────────────────────────────────────────
export interface ApiCasesStats {
  total_cases: number;
  total_no_assigned: number;
  finished_cases: number;
  pending_cases: number;
}

export interface ApiCaseActivity {
  date: string | null;
  finished: number;
  new: number;
}

export interface ApiCaseTimelineItem {
  id: number | string;
  case: string | null;
  status: string | null;
  observations: string | null;
  created_by: string | null;
  created_at: string | null;
}

export interface ApiCaseListClient {
  id: number;
  name: string | null;
  second_name: string | null;
  last_name: string | null;
  second_last_name: string | null;
  email: string | null;
  phone: string | null;
  identification: string | null;
}

export interface ApiCaseListLawyer {
  id: number;
  name: string | null;
  last_name: string | null;
  identification: string | null;
}

export interface ApiCaseListSubCase {
  id: number;
  code: string | null;
  status: string | null;
  priority: string | null;
}

export interface ApiCaseListItem {
  id: number;
  code: string | null;
  client: ApiCaseListClient | null;
  subject: string | null;
  sub_cases: ApiCaseListSubCase[] | null;
  status: string | null;
  lawyer: ApiCaseListLawyer | null;
  description: string | null;
  priority: string | null;
  time_call: number | null;
  isMain: boolean;
}

export interface ApiCaseDetailParent {
  id: number;
  code: string | null;
  status: string | null;
  priority: string | null;
}

export interface ApiCaseDetail extends ApiCaseListItem {
  parent_id: number | null;
  parent: ApiCaseDetailParent | null;
}

export interface UpdateCaseRequestApi {
  client_id?: number;
  subject_id?: number | string;
  priority?: "low" | "medium" | "high";
  description?: string;
}

export interface ChangeCaseStatusRequestApi {
  status: number;
  observation: string | null;
}

export interface AssignCaseLawyerRequestApi {
  lawyer_id: number | string;
  since: string;
  observations?: string;
}

// ─── Clients ──────────────────────────────────────────────────────────────────
export interface ApiClient {
  id: string;
  name: string;
  second_name: string;
  last_name: string;
  second_last_name: string;
  type: "V" | "E" | "J" | "G" | "P";
  identification: string;
  year_of_birth: string;
  gender: "M" | "F" | "O";
  email: string;
  subscription_id: string | number | null;
  last_login: string | null;
  created_at: string;
}

export interface ApiClientDetail extends ApiClient {
  code?: string | null;
  phone?: string | null;
  address?: string | null;
  lawyer_id?: number | null;
}

export interface CreateClientRequest {
  name: string;
  second_name?: string | null;
  last_name: string;
  second_last_name?: string | null;
  type: "V" | "E" | "J" | "G" | "P";
  identification: string;
  code: string;
  phone: string;
  year_of_birth: string; // datetime string
  gender: "M" | "F" | "O";
  email: string;
  password: string;
  password_confirmation: string;
}

export interface UpdateClientRequest {
  name: string;
  second_name?: string | null;
  last_name: string;
  second_last_name?: string | null;
  year_of_birth: string;
  code: string;
  phone: string;
  gender: "M" | "F" | "O";
  email: string;
}

// ─── Lawyers ──────────────────────────────────────────────────────────────────
export interface ApiLawyer {
  id: number;
  lawyer_id?: number | null;
  lawyers_id?: number | null;
  name: string;
  second_name: string | null;
  last_name: string;
  second_last_name: string | null;
  type: string;
  identification: string;
  year_of_birth: string;
  gender: string;
  email: string;
  address: string | null;
  is_active: string;
  last_login: string | null;
  created_at: string | null;
  code_inpre: string;
}

export interface CreateLawyerRequest {
  name: string;
  second_name?: string | null;
  last_name: string;
  second_last_name?: string | null;
  type: "V" | "E" | "J" | "G" | "P";
  identification: string;
  code: string;
  phone: string;
  year_of_birth: string;
  code_inpre: string;
  gender: "M" | "F" | "O";
  email: string;
  password: string;
  address?: string | null;
  password_confirmation: string;
  availabilities: number[];
  subjects: number[];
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
  since: string; // datetime
  until: string; // datetime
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
  since: string; // "HH:mm"
  until: string; // "HH:mm"
  description?: string | null;
}

// ─── Subjects ─────────────────────────────────────────────────────────────────
export interface ApiSubject {
  id: string;
  name: string;
}

// ─── Plans ────────────────────────────────────────────────────────────────────
export interface ApiPlan {
  id: string;
  name: string;
  price: string;
  duration: string;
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

// ─── Subscription History ─────────────────────────────────────────────────────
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

// ─── Users (Admin) ────────────────────────────────────────────────────────────
export interface ApiAdminUser {
  id: number;
  name: string;
  second_name: string | null;
  last_name: string;
  second_last_name: string | null;
  type: string;
  identification: string;
  year_of_birth: string;
  gender: string;
  email: string;
  address: string | null;
  is_active: boolean | string;
  last_login: string | null;
  created_at: string | null;
}

// Roles solo disponibles en detalle individual (GET /users/{id})
export interface ApiUserRole {
  id: string;
  name: string;
  color: string;
}

export interface CreateUserRequest {
  name: string;
  second_name?: string | null;
  last_name: string;
  second_last_name?: string | null;
  type: "V" | "E" | "J" | "G" | "P";
  identification: string;
  code: string;
  phone: string;
  year_of_birth: string;
  gender: "M" | "F" | "O";
  email: string;
  password: string;
  password_confirmation: string;
}

export interface UpdateUserRequest {
  name: string;
  second_name?: string | null;
  last_name: string;
  second_last_name?: string | null;
  year_of_birth: string;
  code: string;
  phone: string;
  gender: "M" | "F" | "O";
  email: string;
}

// ─── Plans ────────────────────────────────────────────────────────────────────
export interface CreatePlanRequest {
  name: string;
  price: number;
  duration: number;
}

// ─── Subjects (mutations) ─────────────────────────────────────────────────────
export interface CreateSubjectRequest {
  name: string;
}

export interface UpdateSubjectRequest {
  name: string;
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

// ─── Query params ─────────────────────────────────────────────────────────────
export interface PaginationParams {
  page?: number;
  per_page?: number;
}

export interface CaseActivityParams {
  since?: string;
  until?: string;
}

export interface CasesListParams extends PaginationParams {
  search?: string;
  status?: number;
  client_id?: number;
}

export interface ClientsParams extends PaginationParams {
  search?: string;
}

export interface SubscriptionHistoryParams extends PaginationParams {
  client?: string | number;
}

export interface GuardsParams extends PaginationParams {
  all?: number; // 1 = all records, 0 or omit = paginated
}

export interface SubjectsParams {
  remove_pagination?: 0 | 1;
}

export interface UsersParams extends PaginationParams {
  search?: string;
}

// ─── Banks ────────────────────────────────────────────────────────────────────
export interface ApiBank {
  id: number;
  name: string;
  code: string;
  is_active: boolean;
}

export interface ApiBankDetail extends ApiBank {
  accounts_count: number;
}

export interface CreateBankRequest {
  name: string;
  code: string;
}

export interface UpdateBankRequest {
  name?: string;
  code?: string;
  is_active?: boolean;
}

export interface BanksParams extends PaginationParams {
  search?: string;
}

// ─── Accounts ─────────────────────────────────────────────────────────────────
export type AccountType = "caja" | "banco";

export interface ApiAccount {
  id: number;
  name: string;
  type: AccountType;
  nro_account: string | null;
  bank_id: number | null;
  bank: string | null;
  description: string | null;
}

export interface ApiAccountDetail {
  id: number;
  name: string;
  type: AccountType;
  nro_account: string | null;
  bank_id: number | null;
  bank_name: string | null;
  description: string | null;
}

export interface CreateAccountRequest {
  name: string;
  type: AccountType;
  nro_account: string;
  bank_id?: number | null;
  description?: string | null;
}

export interface UpdateAccountRequest {
  name?: string;
  type?: AccountType;
  nro_account?: string;
  bank_id?: number | null;
  description?: string | null;
}

export interface AccountsParams extends PaginationParams {
  search?: string;
  type?: AccountType;
  bank_id?: number;
}

// ─── Payments ─────────────────────────────────────────────────────────────────
export interface ApiPayment {
  id: number;
  code: string;
  reference: string | null;
  amount: string | number;
  account_id: number | null;
  account: string | null;
  payment_method_id: number | null;
  payment_method: string | null;
  date_payment: string | null;
  dollar: string | number;
  dollar_date: string | null;
  description: string | null;
}

export interface CreatePaymentRequest {
  amount: number;
  reference?: string | null;
  payment_method_id?: number | null;
  account_id?: number | null;
  dollar: number;
  dollar_date: string;
  description?: string | null;
}

export interface UpdatePaymentRequest extends Partial<CreatePaymentRequest> {}

export interface PaymentsParams extends PaginationParams {}

// ─── Payment Methods ──────────────────────────────────────────────────────────
export interface ApiPaymentMethod {
  id: number;
  name: string;
  is_active?: boolean;
}

export interface CreatePaymentMethodRequest {
  name: string;
}

export interface UpdatePaymentMethodRequest {
  name?: string;
  is_active?: boolean;
}

export interface PaymentMethodsParams extends PaginationParams {}
