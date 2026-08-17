import type { PaginationParams } from "./common.types";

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
  year_of_birth: string;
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

export interface ClientsParams extends PaginationParams {
  search?: string;
}
