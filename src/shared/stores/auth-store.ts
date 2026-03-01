import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserRole } from "@/shared/lib/types";

// ─── Tipos del store ──────────────────────────────────────────────────────────

interface AuthUser {
  id: string | number;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

interface AuthState {
  // Estado
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;

  // Acciones
  setAuth: (token: string, user: AuthUser) => void;
  clearAuth: () => void;
  updateUser: (user: Partial<AuthUser>) => void;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isAuthenticated: false,

      setAuth: (token, user) =>
        set({
          token,
          user,
          isAuthenticated: true,
        }),

      clearAuth: () =>
        set({
          token: null,
          user: null,
          isAuthenticated: false,
        }),

      updateUser: (partial) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...partial } : null,
        })),
    }),
    {
      name: "legalcontigo-auth",
      // Solo persistir token y user, isAuthenticated se deriva
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

// ─── Selectores ───────────────────────────────────────────────────────────────

export const selectToken = (state: AuthState) => state.token;
export const selectUser = (state: AuthState) => state.user;
export const selectIsAuthenticated = (state: AuthState) =>
  state.isAuthenticated;
export const selectUserRole = (state: AuthState) => state.user?.role ?? null;
