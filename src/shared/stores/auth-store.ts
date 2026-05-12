import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserRole, UserRoleData } from "@/shared/lib/types";

// ─── Tipos del store ──────────────────────────────────────────────────────────

interface AuthUser {
  id: string | number;
  name: string;
  email: string;
  role: UserRole;
  roles?: UserRoleData[];
  avatar?: string;
}

interface AuthState {
  // Estado
  user: AuthUser | null;
  isAuthenticated: boolean;

  // Acciones
  setAuth: (user: AuthUser) => void;
  clearAuth: () => void;
  updateUser: (user: Partial<AuthUser>) => void;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      setAuth: (user) =>
        set({
          user,
          isAuthenticated: true,
        }),

      clearAuth: () =>
        set({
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
      // Solo persistir el usuario y el estado derivado de autenticación.
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

// ─── Selectores ───────────────────────────────────────────────────────────────

export const selectUser = (state: AuthState) => state.user;
export const selectIsAuthenticated = (state: AuthState) =>
  state.isAuthenticated;
export const selectUserRole = (state: AuthState) => state.user?.role ?? null;
