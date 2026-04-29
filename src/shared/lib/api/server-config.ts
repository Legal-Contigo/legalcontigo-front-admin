import "server-only";

function normalizeBaseUrl(url: string): string {
  return url.replace(/\/+$/, "");
}

function getRequiredServerUrl(name: "API_URL" | "API_URL_AUTH"): string | null {
  const value = process.env[name];
  return value ? normalizeBaseUrl(value) : null;
}

const apiBaseUrl = getRequiredServerUrl("API_URL");

if (!apiBaseUrl) {
  throw new Error(
    "API_URL no está definida. Agrega API_URL al archivo .env.local con la URL base del backend.",
  );
}

export const SERVER_API_BASE_URL = apiBaseUrl;

export const SERVER_AUTH_API_BASE_URL =
  getRequiredServerUrl("API_URL_AUTH") ?? SERVER_API_BASE_URL;