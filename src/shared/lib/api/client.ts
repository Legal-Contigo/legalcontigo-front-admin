// API Client — Fetch wrapper con interceptores
// Todas las peticiones al backend pasan por aquí

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "https://backend.legalcontigo.com/api";

// ─── Tipos internos ───────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    public data: unknown,
  ) {
    super(`API Error ${status}: ${statusText}`);
    this.name = "ApiError";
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
  // Interceptor: Redirect a login en 401
  (error) => {
    if (error.status === 401 && typeof window !== "undefined") {
      const token = getApiToken();
      // Solo redirigir si teníamos un token (sesión expiró).
      // Si no hay token, es una race condition de carga — no redirigir.
      if (token) {
        setApiToken(null);
        if (!window.location.pathname.includes("/login")) {
          window.location.href = "/login";
        }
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
