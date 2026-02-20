import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { mockUsers } from "./mock-data";
import type { User } from "./types";

declare module "next-auth" {
    interface Session {
        user: User;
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

                // Mock authentication - in production, verify against database
                const validPasswords: Record<string, string> = {
                    "admin@legalcontigo.com": "admin123",
                    "master@legalcontigo.com": "master123",
                    "abogado1@legalcontigo.com": "abogado123",
                    "abogado2@legalcontigo.com": "abogado123",
                    "abogado3@legalcontigo.com": "abogado123",
                };

                if (validPasswords[email] === password) {
                    const user = mockUsers.find((u) => u.email === email);
                    if (user) {
                        return {
                            id: user.id,
                            email: user.email,
                            name: user.name,
                            role: user.role,
                            avatar: user.avatar,
                        };
                    }
                }

                return null;
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
                token.role = (user as User).role;
                token.avatar = (user as User).avatar;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string;
                session.user.role = token.role as User["role"];
                session.user.avatar = token.avatar as string;
            }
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
