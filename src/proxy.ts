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
    const isLoggedIn = !!req.auth;
    const userRole = req.auth?.user?.role;

    // Public routes
    const publicRoutes = ["/login"];
    const isPublicRoute = publicRoutes.includes(nextUrl.pathname);

    // API routes — allow all
    if (nextUrl.pathname.startsWith("/api")) {
        return NextResponse.next();
    }

    // Not logged in → send to login
    if (!isLoggedIn && !isPublicRoute) {
        return NextResponse.redirect(new URL("/login", nextUrl));
    }

    // Logged in on login page → redirect to dashboard
    if (isLoggedIn && isPublicRoute) {
        if (userRole === "abogado") {
            return NextResponse.redirect(new URL("/lawyer/dashboard", nextUrl));
        }
        // Admin, master, o sin rol → admin dashboard por defecto
        return NextResponse.redirect(new URL("/admin/dashboard", nextUrl));
    }

    // Role-based route protection (SOLO cuando el backend asigna roles reales)
    if (isLoggedIn && !hasNoRole(userRole)) {
        if (isAdminRole(userRole) && nextUrl.pathname.startsWith("/lawyer")) {
            return NextResponse.redirect(new URL("/admin/dashboard", nextUrl));
        }
        if (userRole === "abogado" && nextUrl.pathname.startsWith("/admin")) {
            return NextResponse.redirect(new URL("/lawyer/dashboard", nextUrl));
        }
    }
    // Si hasNoRole → permitimos acceso a /admin/* y /lawyer/* sin restricción

    // Redirect root
    if (isLoggedIn && nextUrl.pathname === "/") {
        if (userRole === "abogado") {
            return NextResponse.redirect(new URL("/lawyer/dashboard", nextUrl));
        }
        return NextResponse.redirect(new URL("/admin/dashboard", nextUrl));
    }

    return NextResponse.next();
});

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico|avatars|api/auth|.*\\.png$).*)"],
};
