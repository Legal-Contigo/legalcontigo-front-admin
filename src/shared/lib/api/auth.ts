import { ApiError, getApiToken } from "./client";
import { AUTH_API_BASE_URL } from "./config";
import type { LoginRequest, LoginResponse, VerifyResponse, MutationResponse } from "./types";

async function authFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  includeAuth = true,
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");

  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (includeAuth) {
    const token = getApiToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  let response: Response;
  try {
    response = await fetch(`${AUTH_API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(0, "Error de red", {
      message: "No se pudo conectar con el servidor. Verifica tu conexión a internet.",
    });
  }

  const payload = await response
    .json()
    .catch(() => ({ message: response.statusText }));

  if (!response.ok) {
    throw new ApiError(response.status, response.statusText, payload);
  }

  return payload as T;
}

export async function login(credentials: LoginRequest): Promise<LoginResponse> {
  return authFetch<LoginResponse>(
    "/login",
    {
      method: "POST",
      body: JSON.stringify(credentials),
    },
    false,
  );
}

export async function verify(): Promise<VerifyResponse> {
  return authFetch<VerifyResponse>("/verify", { method: "GET" });
}

export async function logout(): Promise<MutationResponse> {
  return authFetch<MutationResponse>("/logout", { method: "POST" });
}
