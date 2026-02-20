import { NextResponse } from "next/server";
import { auth } from "@/shared/lib/auth";

export default auth((req) => {
    const { nextUrl } = req;
    const isLoggedIn = !!req.auth;
    const userRole = req.auth?.user?.role;

    // Public routes
    const publicRoutes = ["/login"];
    const isPublicRoute = publicRoutes.includes(nextUrl.pathname);

    // API routes - allow all
    if (nextUrl.pathname.startsWith("/api")) {
        return NextResponse.next();
    }

    // If not logged in and trying to access protected route
    if (!isLoggedIn && !isPublicRoute) {
        return NextResponse.redirect(new URL("/login", nextUrl));
    }

    // If logged in and trying to access login page, redirect to appropriate dashboard
    if (isLoggedIn && isPublicRoute) {
        const redirectUrl = userRole === "master" ? "/admin/dashboard" : "/lawyer/dashboard";
        return NextResponse.redirect(new URL(redirectUrl, nextUrl));
    }

    // Role-based route protection
    if (isLoggedIn) {
        // Master trying to access lawyer routes
        if (userRole === "master" && nextUrl.pathname.startsWith("/lawyer")) {
            return NextResponse.redirect(new URL("/admin/dashboard", nextUrl));
        }

        // Lawyer trying to access admin routes
        if (userRole === "abogado" && nextUrl.pathname.startsWith("/admin")) {
            return NextResponse.redirect(new URL("/lawyer/dashboard", nextUrl));
        }

        // Redirect root to appropriate dashboard
        if (nextUrl.pathname === "/") {
            const redirectUrl = userRole === "master" ? "/admin/dashboard" : "/lawyer/dashboard";
            return NextResponse.redirect(new URL(redirectUrl, nextUrl));
        }
    }

    return NextResponse.next();
});

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico|avatars|api/auth|.*\\.png$).*)"],
};
