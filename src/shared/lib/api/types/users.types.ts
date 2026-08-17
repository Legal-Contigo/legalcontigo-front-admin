import type { PaginationParams } from "./common.types";

export interface ApiUser {
  id: number;
  name: string;
  email: string;
  role: string;
  [key: string]: unknown;
}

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

export interface UsersParams extends PaginationParams {
  search?: string;
}
