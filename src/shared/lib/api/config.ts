// Configuración centralizada de la API
// La URL base del backend se lee EXCLUSIVAMENTE desde variables de entorno.
// Nunca hardcodear la URL del backend en el código fuente.

function normalizeBaseUrl(url: string): string {
  // Elimina trailing slash para evitar doble barra en los endpoints
  return url.replace(/\/+$/, "");
}

function getApiBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL;

  if (!url) {
    throw new Error(
      "NEXT_PUBLIC_API_URL no está definida. " +
        "Agrega NEXT_PUBLIC_API_URL al archivo .env.local con la URL base del backend.",
    );
  }

  return normalizeBaseUrl(url);
}

function getAuthApiBaseUrl(): string {
  const authUrl = process.env.NEXT_PUBLIC_API_URL_AUTH;

  if (authUrl) {
    return normalizeBaseUrl(authUrl);
  }

  // Fallback para no romper entornos que aún no definan la variable AUTH.
  const fallbackUrl = process.env.NEXT_PUBLIC_API_URL;
  if (fallbackUrl) {
    return normalizeBaseUrl(fallbackUrl);
  }

  throw new Error(
    "NEXT_PUBLIC_API_URL_AUTH no está definida. " +
      "Agrega NEXT_PUBLIC_API_URL_AUTH al archivo .env.local con la URL base de autenticación.",
  );
}

/**
 * URL base del backend (ej: `https://mi-backend.com/api`).
 *
 * Se resuelve una sola vez desde `process.env.NEXT_PUBLIC_API_URL`.
 * Si la variable no existe, se lanza un error descriptivo.
 */
export const API_BASE_URL: string = getApiBaseUrl();

/**
 * URL base para endpoints de autenticación (ej: `https://mi-backend.com/api`).
 *
 * Se resuelve desde `process.env.NEXT_PUBLIC_API_URL_AUTH`.
 * Si no existe, hace fallback a `process.env.NEXT_PUBLIC_API_URL`.
 */
export const AUTH_API_BASE_URL: string = getAuthApiBaseUrl();
