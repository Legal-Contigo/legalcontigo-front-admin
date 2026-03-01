"use client";

import { useSession, signOut } from "next-auth/react";
import { useEffect, useRef, useCallback } from "react";
import { setApiToken, getApiToken, registerUnauthorizedHandler } from "@/shared/lib/api/client";
import { useAuthStore } from "@/shared/stores/auth-store";

/**
 * Hook que sincroniza el token de NextAuth con:
 * 1. El apiClient (para peticiones fetch)
 * 2. El store de Zustand (para acceso rápido)
 *
 * También maneja:
 * 3. Sesiones expiradas (token backend caducó → detectado en JWT callback)
 * 4. Respuestas 401 del backend (token revocado → detectado en API client)
 *
 * Retorna `isReady` — true cuando el token ya fue inyectado o la sesión es inválida.
 * Debe usarse en un componente alto del árbol (ej: layout).
 */
export function useAuthSync() {
  const { data: session, status } = useSession();
  const { setAuth, clearAuth } = useAuthStore();
  const hasSynced = useRef(false);
  const isSigningOut = useRef(false);

  // Callback estable para cerrar sesión cuando el token es inválido.
  // Se usa tanto para 401 del API client como para token expirado detectado en JWT.
  const handleForceSignOut = useCallback(() => {
    if (isSigningOut.current) return;
    isSigningOut.current = true;

    clearAuth();
    setApiToken(null);
    hasSynced.current = false;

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

  // Sincronización SÍNCRONA: inyectar token en el apiClient inmediatamente
  // durante el render (antes de que los hijos monten sus useQuery).
  // Esto es seguro porque setApiToken solo setea una variable en módulo.
  if (status === "authenticated" && session && !hasSynced.current) {
    // No sincronizar si la sesión tiene error (token expirado)
    const sessionError = session.error;
    if (!sessionError) {
      const apiToken = (session as { apiToken?: string }).apiToken;
      if (apiToken && getApiToken() !== apiToken) {
        setApiToken(apiToken);
        hasSynced.current = true;
      }
    }
  }

  // useEffect para la parte que SÍ requiere side-effects (Zustand store + expired handling)
  useEffect(() => {
    if (status === "authenticated" && session) {
      const sessionError = session.error;

      // Si el backend token expiró (detectado en JWT callback), cerrar sesión
      if (sessionError === "TokenExpired") {
        handleForceSignOut();
        return;
      }

      const apiToken = (session as { apiToken?: string }).apiToken;

      if (apiToken) {
        // Re-asegurar token (por si acaso)
        setApiToken(apiToken);

        // Sincronizar con Zustand store
        setAuth(apiToken, {
          id: session.user.id,
          name: session.user.name ?? "",
          email: session.user.email ?? "",
          role: session.user.role,
          avatar: session.user.avatar,
        });
      }
    }

    if (status === "unauthenticated") {
      setApiToken(null);
      clearAuth();
      hasSynced.current = false;
    }
  }, [session, status, setAuth, clearAuth, handleForceSignOut]);

  const isReady =
    status === "authenticated" && !!getApiToken() ||
    status === "unauthenticated" ||
    status === "loading" && !!getApiToken(); // Si ya tiene token de un render previo

  return { session, status, isReady };
}
