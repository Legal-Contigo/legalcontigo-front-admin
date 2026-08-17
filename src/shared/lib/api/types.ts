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
  page?: number | null;
  active: boolean;
}

// ─── Respuesta genérica de mutación ───────────────────────────────────────────
export interface MutationResponse {
  data: string;
  message: string | null;
}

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

export interface LeadsParams {
  page?: number;
  per_page?: number;
  search?: string;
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

export interface ApiCaseLawyerHistory {
  id: number;
  case: { id: number; code: string | null };
  lawyer: { id: number; code_inpre: string | null; name: string | null };
  since: string | null;
  until: string | null;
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

export interface ApiPortalCaseListItem {
  id: number | string;
  code: string | null;
  subject: string | null;
  status: string | null;
  priority: string | null;
  lawyer_name: string | null;
  description: string | null;
  date: string | null;
  has_sub_cases: string | number | boolean | null;
}

export interface ApiSubCaseListParent {
  id: number;
  code: string | null;
}

export interface ApiSubCaseTimelineItem {
  id: number | string;
  status: string | null;
  observations: string | null;
  created_at: string | null;
}

export interface ApiSubCaseListItem {
  id: number;
  code: string | null;
  client: ApiCaseListClient | null;
  subject: string | null;
  parent: ApiSubCaseListParent | null;
  status: string | null;
  lawyer: ApiCaseListLawyer | null;
  description: string | null;
  priority: string | null;
  time_call: number | null;
}

export interface ApiSubCaseDetail extends ApiSubCaseListItem {
  timeline: ApiSubCaseTimelineItem[];
}

export interface UpdateCaseRequestApi {
  client_id?: number;
  subject_id?: number | string;
  priority?: "low" | "medium" | "high";
  description?: string;
}

export interface CreateCaseRequestApi {
  client_id: number | string;
  subject_id: number | string;
  description: string;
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

export interface CreateClientPaymentRequest {
  amount: number;
  date: string;
  reference?: string | null;
  payment_method_id?: number | null;
  account_id?: number | null;
  dollar?: number | null;
  dollar_date?: string | null;
  description?: string | null;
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
  plan_id: number;
  subscription_amount: number;
  months?: number | null;
  payments: CreateClientPaymentRequest[] | null;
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

export interface ApiLawyerAvailability {
  id: number;
  day: string;
  since: string;
  until: string;
}

export interface ApiLawyerSubject {
  id: number;
  name: string;
}

export interface ApiLawyerDetail extends ApiLawyer {
  user_id: number;
  availabilities: ApiLawyerAvailability[];
  subjects: ApiLawyerSubject[];
}

export interface ApiLawyerCaseHistory {
  id: number;
  case: {
    id: number;
    code: string | null;
  };
  lawyer: {
    id: number;
    code_inpre: string | null;
    name: string | null;
  };
  since: string | null;
  until: string | null;
  observations: string | null;
  created_by: string | null;
  created_at: string | null;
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
  code?: string | null;
  phone?: string | null;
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
  name?: string;
  second_name?: string | null;
  last_name?: string;
  second_last_name?: string | null;
  type?: "V" | "E" | "J" | "G" | "P";
  identification?: string;
  year_of_birth?: string;
  code?: string;
  phone?: string;
  gender?: "M" | "F" | "O";
  email?: string;
  is_active?: boolean;
}

// ─── Plans ────────────────────────────────────────────────────────────────────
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
  search?: string;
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

export type PortalCasesParams = PaginationParams;

export interface SubCasesListParams extends PaginationParams {
  search?: string;
  status?: number;
  client_id?: number;
  parent_id?: number;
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
  search?: string;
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
  currency_id?: number | null;
  currency_code?: string | null;
  symbol?: string | null;
  parent_id?: number | null;
  currency?: string | null;
  balance?: number | string | null;
}

export interface ApiAccountDetail {
  id: number;
  name: string;
  type: AccountType;
  nro_account: string | null;
  bank_id: number | null;
  bank_name: string | null;
  description: string | null;
  currency_id?: number | null;
  currency_code?: string | null;
  symbol?: string | null;
  parent_id?: number | null;
  currency?: string | null;
  balance?: number | string | null;
}

export interface CreateAccountRequest {
  name: string;
  type: AccountType;
  nro_account?: string | null;
  bank_id?: number | null;
  currency_id?: number | null;
  description?: string | null;
}

export interface UpdateAccountRequest {
  name?: string;
  type?: AccountType;
  nro_account?: string | null;
  bank_id?: number | null;
  currency_id?: number | null;
  description?: string | null;
}

export interface AccountsParams extends PaginationParams {
  search?: string;
  type?: AccountType;
  bank_id?: number;
}

// ─── Payments ─────────────────────────────────────────────────────────────────
export type PaymentStatus = 1 | 2 | 3;

export interface ApiPayment {
  id: number;
  code: string;
  status: PaymentStatus;
  reference: string | null;
  amount: string | number;
  account: string | null;
  bank: string | null;
  payment_method: string | null;
  date_payment: string | null;
  dollar: string | number;
  dollar_date: string | null;
  description: string | null;
}

export interface ApiPaymentDetail {
  id: number;
  code: string;
  status?: PaymentStatus | null;
  reference: string | null;
  amount: string | number;
  account: { id: number; name: string; nro_account: string | null } | null;
  bank: { id: number; name: string; code: string } | null;
  payment_method: { id: number; name: string } | null;
  date_payment: string | null;
  dollar: string | number;
  dollar_date: string | null;
  description: string | null;
  invoices: ApiPaymentInvoice[] | null;
}

export interface ApiPaymentInvoice {
  id: number;
  number: string | null;
  nro_control: string | null;
  amount_used: string | number;
  amount_invoice: string | number;
  igtf: string | number;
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

export type UpdatePaymentRequest = Partial<CreatePaymentRequest>;

export type ValidatePaymentStatus = 2 | 3;

export interface ValidatePaymentRequest {
  status: ValidatePaymentStatus;
}

export interface PaymentsParams extends PaginationParams {
  search?: string;
  payment_method_id?: number;
  account_id?: number;
}

// ─── Payment Methods ──────────────────────────────────────────────────────────
export interface ApiPaymentMethod {
  id: number;
  name: string;
  is_active?: boolean;
  has_igtf?: boolean;
}

export interface CreatePaymentMethodRequest {
  name: string;
}

export interface UpdatePaymentMethodRequest {
  name?: string;
  is_active?: boolean;
}

export type PaymentMethodsParams = PaginationParams;

// ─── Services ─────────────────────────────────────────────────────────────────
export interface ApiService {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
}

export interface ServicesParams extends PaginationParams {
  search?: string;
}

// ─── Taxes ────────────────────────────────────────────────────────────────────
export type TaxCalculation = "ADD" | "LESS";
export type TaxType = "IVA" | "ISLR" | "MUNICIPAL";

export interface ApiTax {
  id: number;
  name: string;
  percentage: number;
  type: TaxType;
  calculation: TaxCalculation;
  is_active: boolean;
}

export interface TaxesParams extends PaginationParams {
  search?: string;
}

// ─── Invoices ─────────────────────────────────────────────────────────────────
export type InvoiceStatusLabel = "Pendiente" | "Pagada" | "Cancelada";

export interface ApiInvoice {
  id: number;
  number: string | null;
  nro_control: string | null;
  series: string | null;
  client: string | null;
  total: string | number;
  dollar: string | number;
  dollar_date: string | null;
  cancelled: boolean;
  printed: boolean;
  date: string;
  status: InvoiceStatusLabel;
}

export interface ApiInvoiceItem {
  description: string;
  quantity: number;
  exempt: number;
  total: number;
}

export interface ApiInvoicePayment {
  id: number | null;
  code: string | null;
  reference: string | null;
  account: string | null;
  nro_account: string | null;
  method_payment: string | null;
  amount: number;
  igtf: number;
}

export interface ApiInvoiceTax {
  id: number;
  name: string | null;
  percentage: number;
  amount: number;
}

export interface ApiInvoiceDetail {
  id: number;
  number: string | null;
  nro_control: string | null;
  series: string | null;
  client_id: number;
  client_name: string | null;
  sub_total: string | number;
  exempt_amount: string | number;
  base_amount: string | number;
  total: string | number;
  total_to_pay: string | number;
  dollar: string | number;
  dollar_date: string | null;
  cancelled: boolean;
  printed: boolean;
  items: ApiInvoiceItem[];
  payments: ApiInvoicePayment[];
  taxes: ApiInvoiceTax[];
}

export interface CreateInvoiceItemPayload {
  service_id: number;
  quantity: number;
  exempt: number;
  amount: number;
}

export interface CreateInvoicePaymentPayload {
  payment_id?: number;
  account_id?: number;
  payment_method_id?: number;
  amount: number;
  reference?: string;
  igtf?: number;
  dollar?: number;
  dollar_date?: string;
}

export interface AddInvoicePaymentRequest {
  payments: CreateInvoicePaymentPayload[];
}

export interface CreateInvoiceTaxPayload {
  tax_id: number;
  percentage: number;
  base_amount: number;
  amount: number;
}

export interface CreateInvoiceRequest {
  client_id: number;
  sub_total: number;
  exempt_amount: number;
  base_amount: number;
  total: number;
  total_to_pay: number;
  dollar: number;
  dollar_date: string;
  items: CreateInvoiceItemPayload[];
  taxes?: CreateInvoiceTaxPayload[];
}

export interface UpdateInvoiceRequest {
  number?: string;
  nro_control?: string;
  series?: string;
  client_id?: number;
  sub_total?: number;
  exempt_amount?: number;
  base_amount?: number;
  total?: number;
  total_to_pay?: number;
  cancelled?: boolean;
  printed?: boolean;
}

export interface InvoicesParams extends PaginationParams {
  search?: string;
  client_id?: number;
  cancelled?: boolean;
}

// ─── Invoice Calculate ────────────────────────────────────────────────────────
export interface CalculateInvoiceItem {
  total: number;
  exempt?: number;
}

export interface CalculateInvoiceTax {
  tax_id: number;
  percentage?: number;
}

export interface CalculateInvoicePayment {
  payment_id?: number;
  account_id?: number;
  payment_method_id?: number;
  amount: number;
  reference?: string;
}

export interface CalculateInvoiceRequest {
  items: CalculateInvoiceItem[];
  taxes?: CalculateInvoiceTax[];
  payments?: CalculateInvoicePayment[];
  dollar: number;
}

export interface CalculateInvoiceResponse {
  data: {
    sub_total: number;
    exempt_amount: number;
    base_amount: number;
    taxes: { tax_id: number; name: string; percentage: number; amount: number; calculation: TaxCalculation }[];
    payments: { payment_id: number | null; payment_method_id: number; name: string; amount: number; has_igtf: boolean; igtf: number }[];
    total_igtf: number;
    total: number;
    total_to_pay: number;
    total_dollar: number;
    dollar: number;
  };
}

// ─── Estimates (Presupuestos) ─────────────────────────────────────────────────
export type EstimateStatus = 1 | 2 | 3; // 1=Pendiente, 2=Rechazado, 3=Aceptado

export interface ApiEstimateLawyer {
  id: number;
  name?: string | null;
  first_names?: string | null;
  last_names?: string | null;
}

export interface ApiEstimate {
  id: number;
  code: string;
  lawyer: ApiEstimateLawyer | string | null;
  currency: number;
  currency_date: string | null;
  description: string | null;
  subject: string;
  come_from_case: string | null;
  belong_to_case: string | null;
  status: EstimateStatus;
  amount: number;
  amount_usd: number;
  created_at: string;
}

export interface ApiEstimateItem {
  id: number;
  service_id: number;
  service_name: string;
  quantity: number;
  amount: number;
  description: string | null;
}

export interface ApiEstimateDetail {
  id: number;
  code: string;
  lawyer: ApiEstimateLawyer | null;
  currency: number;
  currency_date: string | null;
  description: string | null;
  status: EstimateStatus;
  subject: string;
  come_from_case: { id: number; code: string } | null;
  belong_to_case: { id: number; code: string } | null;
  amount: number;
  amount_usd: number;
  items: ApiEstimateItem[];
  created_at: string;
}

export interface CreateEstimateItemPayload {
  service_id?: number | null;
  service_name?: string;
  quantity: number;
  amount: number;
  description?: string | null;
}

export interface CreateEstimateRequest {
  lawyer_id: number;
  client_id: number;
  subject_id: number;
  currency: number;
  currency_date: string;
  come_from_case: number;
  description?: string | null;
  items: CreateEstimateItemPayload[];
}

export interface EstimatesParams extends PaginationParams {
  search?: string;
  lawyer_id?: number;
  status?: EstimateStatus;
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

// ─── Movements (Tesorería) ───────────────────────────────────────────────────
export type ApiMovementType =
  | "adjustment"
  | "transfer"
  | "conversion"
  | "fee"
  | "platform_reception"
  | "income_payment";

export interface ApiMovementDetailLine {
  id: number;
  movement_id: number;
  account_id: number;
  account?: ApiAccount | null;
  type: "IN" | "OUT";
  amount: number | string;
  currency_amount?: number | string | null;
  exchange_rate?: number | string | null;
  fee_amount?: number | string | null;
  tax_amount?: number | string | null;
}

export interface ApiMovement {
  id: number;
  type: ApiMovementType;
  effective_at: string;
  reference?: string | null;
  description?: string | null;
  fee_amount?: number | string | null;
  amount?: number | string | null;
  account_name?: string | null;
  tax_amount?: number | string | null;
  fee_type?: string | null;
  notes?: string | null;
  movable_type?: string | null;
  movable_id?: number | null;
  movable?: Record<string, unknown> | null;
  created_at?: string;
  updated_at?: string;
  details?: ApiMovementDetailLine[];
}

export interface ApiMovementDetail extends ApiMovement {
  details: ApiMovementDetailLine[];
}

export interface CreateMovementPayloadApi {
  type: ApiMovementType;
  effective_at: string;
  description?: string | null;
  reference?: string | null;
  notes?: string | null;
  fee_amount?: number;
  tax_amount?: number;
  fee_type?: string | null;

  // Ajustes y Gastos (fee)
  account_id?: number;
  direction?: "IN" | "OUT";
  amount?: number;

  // Transferencias y Conversiones
  origin_account_id?: number;
  destination_account_id?: number;
  operation_amount?: number;
  credited_amount?: number;
  exchange_rate?: number;

  // Recepción de Plataforma (Abono)
  origin_platform?: string;
  received_amount?: number;
  expected_amount?: number;
}

export interface MovementsParams extends PaginationParams {
  search?: string;
  type?: ApiMovementType;
  effective_at?: string;
}

// ─── Treasury Stats (/api/v1/treasury/stats) ─────────────────────────────────
export interface ApiCurrencyTotal {
  currency: string;
  total_balance: number;
  accounts_count: number;
}

export interface ApiTreasuryTotals {
  usdt?: ApiCurrencyTotal;
  usd?: ApiCurrencyTotal;
  ves?: ApiCurrencyTotal;
  [key: string]: ApiCurrencyTotal | undefined;
}

export interface ApiAccountStatsDetail {
  id: number;
  name: string;
  type: string;
  bank_name: string | null;
  currency: string;
  status: string;
  is_reconciled: boolean;
  balance: number;
}

export interface ApiTreasuryStatsData {
  totals: ApiTreasuryTotals;
  accounts_registered_count: number;
  accounts: ApiAccountStatsDetail[];
}

export interface ApiTreasuryStatsResponse {
  data: ApiTreasuryStatsData;
  message: string;
}

// ─── USDT Rate (/api/v1/usdts/today) ──────────────────────────────────────────
export interface ApiUsdtRate {
  id: number;
  value: number;
  last_modified: string;
}

export interface ApiUsdtRateResponse {
  data: ApiUsdtRate;
  message?: string;
}
