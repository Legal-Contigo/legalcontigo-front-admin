import { NextResponse } from "next/server";
import { auth } from "@/shared/lib/auth";
import {
    canAccessAdminPortal,
    canAccessClientPortal,
    canAccessLawyerPortal,
    canManageAdminUsers,
    getDefaultRouteForRole,
    isUnsupportedRole,
} from "@/shared/lib/roles";

export default auth((req) => {
    const { nextUrl } = req;
    const session = req.auth;
    const userRole = session?.user?.role;
    const defaultRoute = getDefaultRouteForRole(userRole);

    // Verificar si la sesión existe Y el token del backend es válido.
    // Si el JWT callback detectó que el token expiró, session.error será "TokenExpired".
    const hasSession = !!session;
    const isTokenExpired = !!(session as Record<string, unknown> | null)?.error;
    const isLoggedIn = hasSession && !isTokenExpired;

    // Public routes
    const publicRoutes = ["/", "/login", "/register"];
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
        return NextResponse.redirect(new URL(defaultRoute, nextUrl));
    }

    if (isLoggedIn) {
        if (isUnsupportedRole(userRole) && nextUrl.pathname !== "/unsupported-role") {
            return NextResponse.redirect(new URL(defaultRoute, nextUrl));
        }

        if (nextUrl.pathname === "/unsupported-role" && !isUnsupportedRole(userRole)) {
            return NextResponse.redirect(new URL(defaultRoute, nextUrl));
        }

        if (nextUrl.pathname === "/role-pending" && userRole !== "sin_rol") {
            return NextResponse.redirect(new URL(defaultRoute, nextUrl));
        }

        if (nextUrl.pathname.startsWith("/admin/persons/users") && !canManageAdminUsers(userRole)) {
            return NextResponse.redirect(new URL(defaultRoute, nextUrl));
        }

        if (nextUrl.pathname.startsWith("/admin") && !canAccessAdminPortal(userRole)) {
            return NextResponse.redirect(new URL(defaultRoute, nextUrl));
        }

        if (nextUrl.pathname.startsWith("/lawyer") && !canAccessLawyerPortal(userRole)) {
            return NextResponse.redirect(new URL(defaultRoute, nextUrl));
        }

        if (nextUrl.pathname.startsWith("/client") && !canAccessClientPortal(userRole)) {
            return NextResponse.redirect(new URL(defaultRoute, nextUrl));
        }

        if (userRole === "sin_rol" && nextUrl.pathname !== "/role-pending") {
            return NextResponse.redirect(new URL(defaultRoute, nextUrl));
        }
    }

    // Redirect root
    if (isLoggedIn && nextUrl.pathname === "/") {
        return NextResponse.redirect(new URL(defaultRoute, nextUrl));
    }

    return NextResponse.next();
});

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico|avatars|api/auth|.*\\.png$).*)"],
};
