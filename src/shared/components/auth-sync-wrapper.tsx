"use client";

import { useAuthSync } from "@/shared/hooks/use-auth-sync";

interface AuthSyncWrapperProps {
  children: React.ReactNode;
}

/**
 * Componente wrapper que sincroniza el token de NextAuth
 * con el apiClient y el store de Zustand.
 * Bloquea el render de los hijos hasta que el token esté inyectado
 * para evitar race conditions con useQuery/fetch.
 * Debe colocarse dentro de <SessionProvider>.
 */
export function AuthSyncWrapper({ children }: AuthSyncWrapperProps) {
  const { isReady } = useAuthSync();

  // Mientras no esté listo, no renderizar los hijos que podrían hacer fetch
  if (!isReady) {
    return null;
  }

  return <>{children}</>;
}
