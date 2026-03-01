"use client";

import { useSession } from "next-auth/react";
import { useEffect, useRef } from "react";
import { setApiToken, getApiToken } from "@/shared/lib/api/client";
import { useAuthStore } from "@/shared/stores/auth-store";

/**
 * Hook que sincroniza el token de NextAuth con:
 * 1. El apiClient (para peticiones fetch)
 * 2. El store de Zustand (para acceso rápido)
 *
 * Retorna `isReady` — true cuando el token ya fue inyectado.
 * Debe usarse en un componente alto del árbol (ej: layout).
 */
export function useAuthSync() {
  const { data: session, status } = useSession();
  const { setAuth, clearAuth } = useAuthStore();
  const hasSynced = useRef(false);

  // Sincronización SÍNCRONA: inyectar token en el apiClient inmediatamente
  // durante el render (antes de que los hijos monten sus useQuery).
  // Esto es seguro porque setApiToken solo setea una variable en módulo.
  if (status === "authenticated" && session && !hasSynced.current) {
    const apiToken = (session as { apiToken?: string }).apiToken;
    if (apiToken && getApiToken() !== apiToken) {
      setApiToken(apiToken);
      hasSynced.current = true;
    }
  }

  // useEffect para la parte que SÍ requiere side-effects (Zustand store)
  useEffect(() => {
    if (status === "authenticated" && session) {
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
  }, [session, status, setAuth, clearAuth]);

  const isReady =
    status === "authenticated" && !!getApiToken() ||
    status === "unauthenticated" ||
    status === "loading" && !!getApiToken(); // Si ya tiene token de un render previo

  return { session, status, isReady };
}
