"use client";

import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { setApiToken } from "@/shared/lib/api/client";
import { useAuthStore } from "@/shared/stores/auth-store";

/**
 * Hook que sincroniza el token de NextAuth con:
 * 1. El apiClient (para peticiones fetch)
 * 2. El store de Zustand (para acceso rápido)
 *
 * Debe usarse en un componente alto del árbol (ej: layout).
 */
export function useAuthSync() {
  const { data: session, status } = useSession();
  const { setAuth, clearAuth } = useAuthStore();

  useEffect(() => {
    if (status === "authenticated" && session) {
      const apiToken = (session as { apiToken?: string }).apiToken;

      if (apiToken) {
        // Inyectar token en el apiClient para todas las peticiones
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
    }
  }, [session, status, setAuth, clearAuth]);

  return { session, status };
}
