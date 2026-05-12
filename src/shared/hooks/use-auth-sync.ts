"use client";

import { useSession, signOut } from "next-auth/react";
import { useEffect, useRef, useCallback } from "react";
import { registerUnauthorizedHandler, setApiSessionState } from "@/shared/lib/api/client";
import { useAuthStore } from "@/shared/stores/auth-store";

/**
 * Hook que sincroniza el estado de autenticación de NextAuth con:
 * 1. El apiClient (para saber si un 401 debe cerrar sesión)
 * 2. El store de Zustand (solo con datos del usuario)
 *
 * También maneja:
 * 3. Sesiones expiradas (token backend caducó → detectado en JWT callback)
 * 4. Respuestas 401 del proxy interno
 *
 * Retorna `isReady` — true cuando NextAuth ya resolvió el estado de sesión.
 * Debe usarse en un componente alto del árbol (ej: layout).
 */
export function useAuthSync() {
  const { data: session, status } = useSession();
  const { setAuth, clearAuth } = useAuthStore();
  const isSigningOut = useRef(false);

  // Callback estable para cerrar sesión cuando el token es inválido.
  // Se usa tanto para 401 del API client como para token expirado detectado en JWT.
  const handleForceSignOut = useCallback(() => {
    if (isSigningOut.current) return;
    isSigningOut.current = true;

    setApiSessionState(false);
    clearAuth();

    signOut({ callbackUrl: "/login?reason=session_expired" }).finally(() => {
      // Reset flag por si signOut falla (para poder reintentar)
      setTimeout(() => { isSigningOut.current = false; }, 5000);
    });
  }, [clearAuth]);

  // Registrar el handler de 401 para el apiClient.
  // Cuando cualquier fetch recibe 401, el interceptor llama a este handler
  // en lugar de hacer window.location.href (que no limpia la cookie de NextAuth).
  useEffect(() => {
    registerUnauthorizedHandler(handleForceSignOut);
    return () => {
      registerUnauthorizedHandler(null);
    };
  }, [handleForceSignOut]);

  useEffect(() => {
    if (status === "authenticated" && session) {
      const sessionError = session.error;

      // Si el backend token expiró (detectado en JWT callback), cerrar sesión
      if (sessionError === "TokenExpired") {
        handleForceSignOut();
        return;
      }

      setApiSessionState(true);
      setAuth({
        id: session.user.id,
        name: session.user.name ?? "",
        email: session.user.email ?? "",
        role: session.user.role,
        roles: session.user.roles,
        avatar: session.user.avatar,
      });

      return;
    }

    if (status === "unauthenticated") {
      setApiSessionState(false);
      clearAuth();
    }
  }, [session, status, setAuth, clearAuth, handleForceSignOut]);

  const isReady = status !== "loading";

  return { session, status, isReady };
}
