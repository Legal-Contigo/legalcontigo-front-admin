import { NextResponse } from "next/server";
import { auth } from "@/shared/lib/auth";

// Helper: roles que acceden al panel de administración
const isAdminRole = (role?: string): boolean =>
    role === "master" || role === "admin";

// Helper: el backend todavía no asignó roles al usuario
const hasNoRole = (role?: string): boolean =>
    !role || role === "sin_rol";

export default auth((req) => {
    const { nextUrl } = req;
    const session = req.auth;
    const userRole = session?.user?.role;

    // Verificar si la sesión existe Y el token del backend es válido.
    // Si el JWT callback detectó que el token expiró, session.error será "TokenExpired".
    const hasSession = !!session;
    const isTokenExpired = !!(session as Record<string, unknown> | null)?.error;
    const isLoggedIn = hasSession && !isTokenExpired;

    // Public routes
    const publicRoutes = ["/login", "/register"];
    const isPublicRoute = publicRoutes.includes(nextUrl.pathname);

    // API routes — allow all
    if (nextUrl.pathname.startsWith("/api")) {
        return NextResponse.next();
    }

    // Token del backend expirado → forzar login para re-autenticar
    if (hasSession && isTokenExpired && !isPublicRoute) {
        const loginUrl = new URL("/login", nextUrl);
        loginUrl.searchParams.set("reason", "session_expired");
        return NextResponse.redirect(loginUrl);
    }

    // Not logged in → send to login
    if (!isLoggedIn && !isPublicRoute) {
        return NextResponse.redirect(new URL("/login", nextUrl));
    }

    // Logged in on login page → redirect to dashboard
    if (isLoggedIn && isPublicRoute) {
        // TODO: Restaurar distinción por rol cuando el backend devuelva roles reales
        // if (userRole === "abogado") {
        //     return NextResponse.redirect(new URL("/lawyer/cases", nextUrl));
        // }
        return NextResponse.redirect(new URL("/admin/dashboard", nextUrl));
    }

    // Role-based route protection — DESHABILITADO temporalmente
    // El backend de prueba no devuelve roles, así que desactivamos para evitar
    // redirect loops. Restaurar cuando roles estén disponibles.
    // if (isLoggedIn && !hasNoRole(userRole)) {
    //     if (isAdminRole(userRole) && nextUrl.pathname.startsWith("/lawyer")) {
    //         return NextResponse.redirect(new URL("/admin/dashboard", nextUrl));
    //     }
    //     if (userRole === "abogado" && nextUrl.pathname.startsWith("/admin")) {
    //         return NextResponse.redirect(new URL("/lawyer/cases", nextUrl));
    //     }
    // }

    // Redirect root
    if (isLoggedIn && nextUrl.pathname === "/") {
        // TODO: Restaurar distinción por rol cuando el backend devuelva roles reales
        // if (userRole === "abogado") {
        //     return NextResponse.redirect(new URL("/lawyer/cases", nextUrl));
        // }
        return NextResponse.redirect(new URL("/admin/dashboard", nextUrl));
    }

    return NextResponse.next();
});

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico|avatars|api/auth|.*\\.png$).*)"],
};
