import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { User } from "./types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "https://backend.legalcontigo.com/api";

declare module "next-auth" {
  interface Session {
    user: User;
    apiToken?: string;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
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
          const res = await fetch(`${API_BASE_URL}/login`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({ email, password }),
          });

          if (!res.ok) return null;

          const json = await res.json();
          const { token, user } = json.data;

          if (!token || !user) return null;

          // 2. Resolver el rol del usuario
          //    Prioridad: user.role > user.roles[] > GET /users/{id}.roles[] > "admin" default
          const roleMap: Record<string, string> = {
            admin: "admin",
            master: "master",
            abogado: "abogado",
            lawyer: "abogado",
          };

          let role: string = "sin_rol"; // default mientras el backend no asigne roles

          if (user.role) {
            // Caso ideal: el login ya devuelve role
            role = roleMap[user.role] ?? user.role;
          } else if (user.roles && Array.isArray(user.roles) && user.roles.length > 0) {
            // El login devuelve roles[]
            const first = typeof user.roles[0] === "string" ? user.roles[0] : user.roles[0]?.name;
            role = roleMap[first] ?? first ?? "admin";
          } else {
            // 3. Intentar obtener roles desde /users/{id} (UserShowResource incluye roles)
            try {
              const userRes = await fetch(`${API_BASE_URL}/users/${user.id}`, {
                headers: {
                  Authorization: `Bearer ${token}`,
                  Accept: "application/json",
                },
              });
              if (userRes.ok) {
                const userJson = await userRes.json();
                const userData = userJson.data ?? userJson;
                if (userData.roles && Array.isArray(userData.roles) && userData.roles.length > 0) {
                  const first = typeof userData.roles[0] === "string"
                    ? userData.roles[0]
                    : userData.roles[0]?.name;
                  role = roleMap[first] ?? first ?? "admin";
                }
              }
            } catch {
              // Si falla, seguimos con el default "admin"
              console.warn("[Auth] Could not fetch user roles from /users/{id}, using default role");
            }
          }

          const fullName = [user.name, user.second_name, user.last_name, user.second_last_name]
            .filter(Boolean)
            .join(" ");

          return {
            id: String(user.id),
            email: user.email,
            name: fullName || user.name || email,
            role,
            apiToken: token,
          };
        } catch (error) {
          console.error("[Auth] Login failed:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as User & { apiToken?: string }).role;
        token.apiToken = (user as User & { apiToken?: string }).apiToken;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as User["role"];
      }
      // Exponer el apiToken en la sesión para uso en el cliente
      (session as { apiToken?: string }).apiToken = token.apiToken as string;
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
});
