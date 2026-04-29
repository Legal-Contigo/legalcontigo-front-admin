"use client";

import { useAuthSync } from "@/shared/hooks/use-auth-sync";

interface AuthSyncWrapperProps {
  children: React.ReactNode;
}

/**
 * Componente wrapper que sincroniza el estado de autenticación de NextAuth
 * con el apiClient y el store de Zustand.
 * Bloquea el render de los hijos hasta que NextAuth resuelva la sesión
 * para evitar carreras tempranas con useQuery/fetch.
 * Debe colocarse dentro de <SessionProvider>.
 */
export function AuthSyncWrapper({ children }: AuthSyncWrapperProps) {
  const { isReady, status } = useAuthSync();

  // Mientras no esté listo, mostrar un indicador mínimo de carga
  if (!isReady) {
    if (status === "loading") {
      return (
        <div className="flex h-screen w-full items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-primary" />
        </div>
      );
    }
    return null;
  }

  return <>{children}</>;
}
