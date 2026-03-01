// Configuración centralizada de la API
// La URL base del backend se lee EXCLUSIVAMENTE desde variables de entorno.
// Nunca hardcodear la URL del backend en el código fuente.

function getApiBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL;

  if (!url) {
    throw new Error(
      "NEXT_PUBLIC_API_URL no está definida. " +
        "Agrega NEXT_PUBLIC_API_URL al archivo .env.local con la URL base del backend.",
    );
  }

  // Elimina trailing slash para evitar doble barra en los endpoints
  return url.replace(/\/+$/, "");
}

/**
 * URL base del backend (ej: `https://mi-backend.com/api`).
 *
 * Se resuelve una sola vez desde `process.env.NEXT_PUBLIC_API_URL`.
 * Si la variable no existe, se lanza un error descriptivo.
 */
export const API_BASE_URL: string = getApiBaseUrl();
