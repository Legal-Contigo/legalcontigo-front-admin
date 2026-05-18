import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { User } from "./types";
import { SERVER_API_BASE_URL, SERVER_AUTH_API_BASE_URL } from "./api/server-config";
import { extractUserRoles, resolvePrimaryRole } from "./roles";

const BACKEND_DEFAULT_TIMEZONE_OFFSET = "-04:00";

class LoginStatusError extends CredentialsSignin {
  constructor(code: string) {
    super();
    this.code = code;
  }
}

function resolveLoginErrorCode(status: number): string {
  switch (status) {
    case 401:
    case 422:
    case 500:
      return String(status);
    default:
      return "0";
  }
}

function parseBackendExpiration(value: string): number | null {
  const normalizedValue = value.trim();

  if (!normalizedValue) {
    return null;
  }

  const isoLikeValue = normalizedValue.includes("T")
    ? normalizedValue
    : normalizedValue.replace(" ", "T");

  const hasExplicitTimezone = /(?:[zZ]|[+-]\d{2}:\d{2})$/.test(isoLikeValue);
  const candidate = hasExplicitTimezone
    ? isoLikeValue
    : `${isoLikeValue}${BACKEND_DEFAULT_TIMEZONE_OFFSET}`;
  const parsedTimestamp = Date.parse(candidate);

  return Number.isNaN(parsedTimestamp) ? null : parsedTimestamp;
}

declare module "next-auth" {
  interface Session {
    user: User;
    error?: "TokenExpired";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: User["role"];
    roles?: User["roles"];
    apiToken?: string | null;
    apiTokenExpiresAt?: string | null;
    tokenSetAt?: number;
    error?: "TokenExpired";
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  logger: {
    error(code, ...message) {
      // CredentialsSignin es un error esperado (credenciales incorrectas), no ensuciar la consola
      if (code instanceof Error && code.name === "CredentialsSignin") return;
      console.error(`[Auth] Error (${typeof code === 'string' ? code : code?.name ?? 'unknown'}):`, ...message);
    },
    warn(code) {
      console.warn(`[Auth] Advertencia: ${code}`);
    },
    debug() {
      // Descomentar para debug: console.debug(`[Auth] Debug (${code}):`, ...message);
    },
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email as string;
        const password = credentials?.password as string;

        if (!email || !password) return null;

        try {
          // 1. Login — obtener token
          const res = await fetch(`${SERVER_AUTH_API_BASE_URL}/login`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({ email, password }),
          });

          if (!res.ok) {
            const errorBody = await res.text();
            let detail = errorBody;
            try {
              const parsed = JSON.parse(errorBody);
              detail = parsed.message || parsed.error || errorBody;
            } catch { /* no es JSON, usar texto crudo */ }
            console.warn(
              `[Auth] Login fallido para ${email} — HTTP ${res.status}: ${detail}`
            );
            throw new LoginStatusError(resolveLoginErrorCode(res.status));
          }

          const json = await res.json();
          const { token, user, expires_at } = json.data;

          if (!token || !user) {
            console.error("[Auth] Login failed: respuesta incompleta del backend");
            throw new LoginStatusError("0");
          }

          // 2. Resolver roles del usuario.
          // Prioridad: login.roles[] > login.role > GET /users/{id}.roles[] > sin_rol.
          let roles = extractUserRoles({
            role: typeof user.role === "string" ? user.role : null,
            roles: user.roles,
          });

          if (!roles.length) {
            try {
              const userRes = await fetch(`${SERVER_API_BASE_URL}/users/${user.id}`, {
                headers: {
                  Authorization: `Bearer ${token}`,
                  Accept: "application/json",
                },
              });

              if (userRes.ok) {
                const userJson = await userRes.json();
                const userData = userJson.data ?? userJson;
                roles = extractUserRoles({
                  role: typeof userData.role === "string" ? userData.role : null,
                  roles: userData.roles,
                });
              }
            } catch {
              console.warn("[Auth] Could not fetch user roles from /users/{id}");
            }
          }

          const role = resolvePrimaryRole({
            role: typeof user.role === "string" ? user.role : null,
            roles,
          });

          const fullName = [user.name, user.second_name, user.last_name, user.second_last_name]
            .filter(Boolean)
            .join(" ");

          return {
            id: String(user.id),
            email: user.email,
            name: fullName || user.name || email,
            role,
            roles,
            apiToken: token,
            apiTokenExpiresAt: expires_at ?? null,
          };
        } catch (error) {
          if (error instanceof CredentialsSignin) {
            throw error;
          }

          console.error("[Auth] Login failed:", error);
          throw new LoginStatusError("0");
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as User & { apiToken?: string }).role;
        token.roles = (user as User).roles;
        token.apiToken = (user as User & { apiToken?: string }).apiToken;
        token.apiTokenExpiresAt = (user as Record<string, unknown>).apiTokenExpiresAt as string | null;
        token.tokenSetAt = Date.now();
        delete token.error;
      }

      // Verificar si el token del backend ha expirado basándose en expires_at
      if (token.apiToken && token.apiTokenExpiresAt) {
        const expiresAt = parseBackendExpiration(token.apiTokenExpiresAt as string);
        const tokenSetAt = (token.tokenSetAt as number) || 0;
        // Solo usar expires_at si es al menos 5 min después de la creación (sanity check)
        const minLifetime = 5 * 60 * 1000;
        if (expiresAt && expiresAt - tokenSetAt > minLifetime && Date.now() >= expiresAt) {
          console.warn("[Auth] Backend API token ha expirado (expires_at)");
          token.apiToken = null;
          token.error = "TokenExpired";
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as User["role"];
        session.user.roles = token.roles as User["roles"];
      }
      // Propagar error de token expirado al cliente
      if (token.error) {
        session.error = token.error as "TokenExpired";
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 horas — se alinea con el tiempo de vida del token del backend
  },
});
