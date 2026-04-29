import "server-only";

type ServerUrlEnvName = "API_URL" | "API_URL_AUTH";

const LEGACY_SERVER_URL_ENV_NAMES: Record<
  ServerUrlEnvName,
  "NEXT_PUBLIC_API_URL" | "NEXT_PUBLIC_API_URL_AUTH"
> = {
  API_URL: "NEXT_PUBLIC_API_URL",
  API_URL_AUTH: "NEXT_PUBLIC_API_URL_AUTH",
};

function normalizeBaseUrl(url: string): string {
  return url.replace(/\/+$/, "");
}

function getRequiredServerUrl(name: ServerUrlEnvName): string | null {
  const value = process.env[name] ?? process.env[LEGACY_SERVER_URL_ENV_NAMES[name]];
  return value ? normalizeBaseUrl(value) : null;
}

const apiBaseUrl = getRequiredServerUrl("API_URL");

if (!apiBaseUrl) {
  throw new Error(
    "API_URL no está definida. Agrega API_URL o NEXT_PUBLIC_API_URL al archivo .env.local con la URL base del backend.",
  );
}

export const SERVER_API_BASE_URL = apiBaseUrl;

export const SERVER_AUTH_API_BASE_URL =
  getRequiredServerUrl("API_URL_AUTH") ?? SERVER_API_BASE_URL;