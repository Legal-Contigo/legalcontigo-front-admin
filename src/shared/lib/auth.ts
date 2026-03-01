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

          // Mapear rol del backend a nuestro tipo UserRole
          const roleMap: Record<string, string> = {
            admin: "admin",
            master: "master",
            abogado: "abogado",
            lawyer: "abogado",
          };

          return {
            id: String(user.id),
            email: user.email,
            name: user.name,
            role: roleMap[user.role] ?? user.role,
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
