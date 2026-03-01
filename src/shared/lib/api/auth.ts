import { apiClient } from "./client";
import type { LoginRequest, LoginResponse, VerifyResponse, MutationResponse } from "./types";

export async function login(credentials: LoginRequest): Promise<LoginResponse> {
  return apiClient.post<LoginResponse>("/login", credentials);
}

export async function verify(): Promise<VerifyResponse> {
  return apiClient.get<VerifyResponse>("/verify");
}

export async function logout(): Promise<MutationResponse> {
  return apiClient.post<MutationResponse>("/logout");
}
