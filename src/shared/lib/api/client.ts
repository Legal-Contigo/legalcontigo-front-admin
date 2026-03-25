// API Client — Fetch wrapper con interceptores
// Todas las peticiones al backend pasan por aquí

import { API_BASE_URL } from "./config";

// ─── Tipos internos ───────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    public data: unknown,
  ) {
    super(ApiError.extractMessage(status, statusText, data));
    this.name = "ApiError";
  }

  /**
   * Extrae un mensaje legible de la respuesta del backend.
   * Soporta formatos Laravel:
   * - { message: "..." }
   * - { error: "...", message: "..." }
   * - { error: "...", messages: { campo: ["error1", "error2"] } }
   */
  private static extractMessage(
    status: number,
    statusText: string,
    data: unknown,
  ): string {
    if (data && typeof data === "object") {
      const d = data as Record<string, unknown>;

      // Errores de validación Laravel: { messages: { campo: [...] } }
      if (d.messages && typeof d.messages === "object") {
        const msgs = d.messages as Record<string, string[]>;
        const firstErrors = Object.values(msgs)
          .flat()
          .slice(0, 3);
        if (firstErrors.length > 0) return firstErrors.join(". ");
      }

      // Errores de validación Laravel más comunes: { errors: { campo: [...] } }
      if (d.errors && typeof d.errors === "object") {
        const msgs = d.errors as Record<string, string[]>;
        const firstErrors = Object.values(msgs)
          .flat()
          .slice(0, 3);
        if (firstErrors.length > 0) return firstErrors.join(". ");
      }

      // Mensaje directo: { message: "..." }
      if (typeof d.message === "string" && d.message) return d.message;

      // Error string: { error: "..." }
      if (typeof d.error === "string" && d.error) return d.error;
    }

    return `Error del servidor (${status})`;
  }
}

type RequestInterceptor = (
  config: RequestInit & { url: string },
) => RequestInit & { url: string };

type ResponseInterceptor = (response: Response) => Response | Promise<Response>;
type ErrorInterceptor = (error: ApiError) => void;

// ─── Token Management ─────────────────────────────────────────────────────────

let _token: string | null = null;

export function setApiToken(token: string | null) {
  _token = token;
}

export function getApiToken(): string | null {
  return _token;
}
// ─── Unauthorized Handler (401) ─────────────────────────────────────────────────
// Callback que se registra desde el lado React (useAuthSync) para manejar
// respuestas 401 con signOut de NextAuth. Esto evita que un simple
// window.location.href deje la cookie de sesión activa y cause un
// redirect loop (middleware ve cookie → dashboard → 401 → login → loop).

type UnauthorizedHandler = () => void;
let _onUnauthorized: UnauthorizedHandler | null = null;
let _isHandling401 = false;

export function registerUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  _onUnauthorized = handler;
}
// ─── Interceptors ─────────────────────────────────────────────────────────────

const requestInterceptors: RequestInterceptor[] = [
  // Interceptor: Inyectar Bearer Token
  (config) => {
    const token = getApiToken();
    if (token) {
      const headers = new Headers(config.headers);
      headers.set("Authorization", `Bearer ${token}`);
      config.headers = headers;
    }
    return config;
  },
  // Interceptor: Content-Type y Accept
  (config) => {
    const headers = new Headers(config.headers);
    if (!headers.has("Content-Type") && config.body) {
      headers.set("Content-Type", "application/json");
    }
    headers.set("Accept", "application/json");
    config.headers = headers;
    return config;
  },
];

const responseInterceptors: ResponseInterceptor[] = [];

const errorInterceptors: ErrorInterceptor[] = [
  // Interceptor: Manejar 401 (sesión expirada / token inválido)
  (error) => {
    if (error.status === 401 && typeof window !== "undefined") {
      const token = getApiToken();
      // Solo actuar si teníamos un token (sesión expiró).
      // Si no hay token, es una race condition de carga — no actuar.
      if (token && !_isHandling401) {
        _isHandling401 = true;
        setApiToken(null);

        if (_onUnauthorized) {
          // Usar el handler registrado (signOut de NextAuth) para limpiar
          // tanto el token como la cookie de sesión, evitando redirect loops.
          _onUnauthorized();
        } else if (!window.location.pathname.includes("/login")) {
          // Fallback: si no hay handler registrado, redirigir directamente
          window.location.href = "/login";
        }

        // Reset flag después de un tiempo para permitir re-manejo si es necesario
        setTimeout(() => { _isHandling401 = false; }, 5000);
      }
    }
  },
];

// ─── Core Fetch ───────────────────────────────────────────────────────────────

async function baseFetch<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  let config: RequestInit & { url: string } = {
    ...options,
    url: `${API_BASE_URL}${endpoint}`,
  };

  // Aplicar request interceptors
  for (const interceptor of requestInterceptors) {
    config = interceptor(config);
  }

  const { url, ...fetchOptions } = config;

  let response: Response;
  try {
    response = await fetch(url, fetchOptions);
  } catch (networkError) {
    throw new ApiError(0, "Error de red", {
      message: "No se pudo conectar con el servidor. Verifica tu conexión a internet.",
    });
  }

  // Aplicar response interceptors
  for (const interceptor of responseInterceptors) {
    response = await interceptor(response);
  }

  // Manejo de errores HTTP
  if (!response.ok) {
    let errorData: unknown;
    try {
      errorData = await response.json();
    } catch {
      errorData = { message: response.statusText };
    }

    const apiError = new ApiError(response.status, response.statusText, errorData);

    // Aplicar error interceptors
    for (const interceptor of errorInterceptors) {
      interceptor(apiError);
    }

    throw apiError;
  }

  // Parsear respuesta
  const data = (await response.json()) as T;
  return data;
}

// ─── Métodos HTTP ─────────────────────────────────────────────────────────────

function buildQuery(params?: Record<string, unknown>): string {
  if (!params) return "";
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  }
  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export const apiClient = {
  get<T>(endpoint: string, params?: Record<string, unknown>): Promise<T> {
    return baseFetch<T>(`${endpoint}${buildQuery(params)}`, {
      method: "GET",
    });
  },

  post<T>(endpoint: string, body?: unknown): Promise<T> {
    return baseFetch<T>(endpoint, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    });
  },

  put<T>(endpoint: string, body?: unknown): Promise<T> {
    return baseFetch<T>(endpoint, {
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    });
  },

  delete<T>(endpoint: string): Promise<T> {
    return baseFetch<T>(endpoint, {
      method: "DELETE",
    });
  },
};

// ─── Re-export para conveniencia ──────────────────────────────────────────────
export { API_BASE_URL };
