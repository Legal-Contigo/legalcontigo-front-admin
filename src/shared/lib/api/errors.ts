// ─── API Error Domain ────────────────────────────────────────────────────────
// Tipado y utilidades para manejo unificado de respuestas de error del backend Laravel

export interface LaravelValidationPayload {
  error?: string;
  message?: string;
  messages?: Record<string, string[] | string>;
  errors?: Record<string, string[] | string>;
  data?: unknown;
  success?: boolean;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly statusText: string;
  public readonly data: unknown;
  public readonly fieldErrors: Record<string, string[]>;

  constructor(status: number, statusText: string, data: unknown) {
    const fieldErrors = ApiError.extractFieldErrors(data);
    const message = ApiError.extractMessage(status, statusText, data, fieldErrors);

    super(message);
    this.name = "ApiError";
    this.status = status;
    this.statusText = statusText;
    this.data = data;
    this.fieldErrors = fieldErrors;
  }

  /**
   * Extrae los errores por campo enviados por Laravel en cualquiera de sus formatos:
   * 1. { messages: { campo: ["error1", "error2"] } } -> Usado en CustomExceptionHandler
   * 2. { errors: { campo: ["error1", "error2"] } } -> Estándar de Laravel ValidationException
   * 3. { data: { campo: ["error1"] } } -> Usado en algunas respuestas de Controller::sendError
   */
  public static extractFieldErrors(data: unknown): Record<string, string[]> {
    if (!data || typeof data !== "object") {
      return {};
    }

    const payload = data as Record<string, unknown>;
    const rawErrors = payload.messages ?? payload.errors ?? (payload.success === false && typeof payload.data === "object" ? payload.data : null);

    if (!rawErrors || typeof rawErrors !== "object" || Array.isArray(rawErrors)) {
      return {};
    }

    const normalized: Record<string, string[]> = {};

    for (const [key, value] of Object.entries(rawErrors as Record<string, unknown>)) {
      if (Array.isArray(value)) {
        normalized[key] = value.map(String).filter(Boolean);
      } else if (typeof value === "string" && value.trim()) {
        normalized[key] = [value.trim()];
      }
    }

    return normalized;
  }

  /**
   * Extrae un mensaje amigable y legible para el usuario.
   */
  public static extractMessage(
    status: number,
    statusText: string,
    data: unknown,
    fieldErrors: Record<string, string[]> = {},
  ): string {
    if (data && typeof data === "object") {
      const payload = data as Record<string, unknown>;

      // 1. Si hay un mensaje directo explícito y no es genérico "Error de validación"
      if (typeof payload.message === "string" && payload.message.trim()) {
        const msg = payload.message.trim();
        // Si el mensaje es una descripción específica, la priorizamos
        if (msg !== "The given data was invalid." && msg !== "Error de validación") {
          return msg;
        }
      }

      // 2. Si hay errores de campos, usamos los primeros mensajes relevantes
      const allFieldMessages = Object.values(fieldErrors).flat();
      if (allFieldMessages.length > 0) {
        return allFieldMessages.slice(0, 3).join(". ");
      }

      // 3. Error como string directo { error: "..." }
      if (typeof payload.error === "string" && payload.error.trim()) {
        return payload.error.trim();
      }

      // 4. Mensaje que vino como "The given data was invalid." o fallback de payload.message
      if (typeof payload.message === "string" && payload.message.trim()) {
        return payload.message.trim();
      }
    }

    if (status === 0) {
      return "No se pudo conectar con el servidor. Verifica tu conexión a internet.";
    }

    if (status === 401) {
      return "Sesión expirada o no autorizada. Por favor, inicia sesión nuevamente.";
    }

    if (status === 403) {
      return "No tienes permisos suficientes para realizar esta acción.";
    }

    if (status === 404) {
      return "El recurso solicitado no fue encontrado o no existe.";
    }

    if (status === 422) {
      return "Los datos proporcionados son inválidos o contienen errores.";
    }

    if (status >= 500) {
      return "Ocurrió un error en el servidor. Inténtalo más tarde.";
    }

    return statusText || `Error inesperado (${status})`;
  }

  // ─── Helpers de Clasificación de Errores ─────────────────────────────────────

  public isValidationError(): boolean {
    return this.status === 422 && Object.keys(this.fieldErrors).length > 0;
  }

  public isIntegrityError(): boolean {
    if (this.status !== 422) return false;
    const msg = this.message.toLowerCase();
    return (
      msg.includes("integridad") ||
      msg.includes("restricción") ||
      msg.includes("dependientes") ||
      msg.includes("clave foránea") ||
      msg.includes("foreign key")
    );
  }

  public isUnauthorized(): boolean {
    return this.status === 401;
  }

  public isForbidden(): boolean {
    return this.status === 403;
  }

  public isNotFound(): boolean {
    return this.status === 404;
  }

  public isServerError(): boolean {
    return this.status >= 500;
  }

  public isNetworkError(): boolean {
    return this.status === 0;
  }

  public getFieldErrorMessage(field: string): string | undefined {
    return this.fieldErrors[field]?.[0];
  }
}

// ─── Type Guards & Utilities ──────────────────────────────────────────────────

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function getErrorMessage(error: unknown, fallback = "Ocurrió un error inesperado."): string {
  if (error instanceof ApiError) {
    return error.message || fallback;
  }
  if (error instanceof Error) {
    return error.message || fallback;
  }
  if (typeof error === "string" && error.trim()) {
    return error.trim();
  }
  return fallback;
}
