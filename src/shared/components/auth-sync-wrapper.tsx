"use client";

import { useAuthSync } from "@/shared/hooks/use-auth-sync";

interface AuthSyncWrapperProps {
  children: React.ReactNode;
}

/**
 * Componente wrapper que sincroniza el token de NextAuth
 * con el apiClient y el store de Zustand.
 * Debe colocarse dentro de <SessionProvider>.
 */
export function AuthSyncWrapper({ children }: AuthSyncWrapperProps) {
  useAuthSync();
  return <>{children}</>;
}
