import type { UserRole, UserRoleData } from "@/shared/lib/types";

const ROLE_PRIORITY: Record<UserRole, number> = {
  "super-admin": 0,
  usuario: 1,
  abogado: 2,
  cliente: 3,
  sin_rol: 4,
};

const ROLE_LABELS: Record<UserRole, string> = {
  "super-admin": "Super Admin",
  usuario: "Usuario",
  abogado: "Abogado",
  cliente: "Cliente",
  sin_rol: "Sin rol asignado",
};

const LEGACY_ROLE_ALIASES: Record<string, UserRole> = {
  "super-admin": "super-admin",
  super_admin: "super-admin",
  master: "super-admin",
  admin: "usuario",
  usuario: "usuario",
  abogado: "abogado",
  lawyer: "abogado",
  cliente: "cliente",
  client: "cliente",
  sin_rol: "sin_rol",
};

interface RoleSource {
  role?: string | null;
  roles?: unknown;
}

export function normalizeUserRole(value: string | null | undefined): UserRole {
  if (!value) {
    return "sin_rol";
  }

  return LEGACY_ROLE_ALIASES[value.trim().toLowerCase()] ?? "sin_rol";
}

function normalizeRoleEntry(entry: unknown): UserRoleData | null {
  if (typeof entry === "string") {
    const name = normalizeUserRole(entry);
    return {
      id: name,
      name,
      color: null,
    };
  }

  if (typeof entry !== "object" || entry === null) {
    return null;
  }

  const rawEntry = entry as Record<string, unknown>;
  const name = normalizeUserRole(
    typeof rawEntry.name === "string" ? rawEntry.name : null,
  );

  return {
    id:
      typeof rawEntry.id === "string" || typeof rawEntry.id === "number"
        ? rawEntry.id
        : name,
    name,
    color: typeof rawEntry.color === "string" ? rawEntry.color : null,
  };
}

export function extractUserRoles(source?: RoleSource | null): UserRoleData[] {
  const normalizedRoles = Array.isArray(source?.roles)
    ? source.roles.map(normalizeRoleEntry).filter((role): role is UserRoleData => !!role)
    : [];

  const fallbackRole = normalizeUserRole(source?.role);

  if (!normalizedRoles.length && fallbackRole !== "sin_rol") {
    normalizedRoles.push({
      id: fallbackRole,
      name: fallbackRole,
      color: null,
    });
  }

  const uniqueRoles = new Map<UserRole, UserRoleData>();

  for (const role of normalizedRoles) {
    if (!uniqueRoles.has(role.name)) {
      uniqueRoles.set(role.name, role);
    }
  }

  return Array.from(uniqueRoles.values()).sort(
    (left, right) => ROLE_PRIORITY[left.name] - ROLE_PRIORITY[right.name],
  );
}

export function resolvePrimaryRole(source?: RoleSource | null): UserRole {
  const [primaryRole] = extractUserRoles(source);
  return primaryRole?.name ?? normalizeUserRole(source?.role);
}

export function isAdminRole(role: UserRole | null | undefined): boolean {
  return role === "super-admin" || role === "usuario";
}

export function isSuperAdminRole(role: UserRole | null | undefined): boolean {
  return role === "super-admin";
}

export function isLawyerRole(role: UserRole | null | undefined): boolean {
  return role === "abogado";
}

export function isClientRole(role: UserRole | null | undefined): boolean {
  return role === "cliente";
}

export function canAccessAdminPortal(role: UserRole | null | undefined): boolean {
  return isAdminRole(role);
}

export function canAccessLawyerPortal(role: UserRole | null | undefined): boolean {
  return isLawyerRole(role);
}

export function canAccessClientPortal(role: UserRole | null | undefined): boolean {
  return isClientRole(role);
}

export function canManageAdminUsers(role: UserRole | null | undefined): boolean {
  return isSuperAdminRole(role);
}

export function getRoleLabel(role: UserRole | null | undefined): string {
  if (!role) {
    return ROLE_LABELS.sin_rol;
  }

  return ROLE_LABELS[role] ?? ROLE_LABELS.sin_rol;
}

export function isUnsupportedRole(role: UserRole | null | undefined): boolean {
  return isLawyerRole(role) || isClientRole(role);
}

export function getDefaultRouteForRole(role: UserRole | null | undefined): string {
  if (isAdminRole(role)) {
    return "/admin/dashboard";
  }

  if (isUnsupportedRole(role)) {
    return "/unsupported-role";
  }

  return "/role-pending";
}