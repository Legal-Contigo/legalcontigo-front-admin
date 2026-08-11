import {
  Activity,
  BookOpen,
  Briefcase,
  CalendarDays,
  CreditCard,
  DollarSign,
  Home,
  ShieldUser,
  Users,
  type LucideIcon,
} from "lucide-react";

import {
  canAccessAdminPortal,
  canAccessClientPortal,
  canAccessLawyerPortal,
  canManageAdminUsers,
} from "@/shared/lib/roles";
import type { User } from "@/shared/lib/types";

interface AppSidebarNavSubItem {
  title: string;
  url: string;
  isActive: boolean;
}

interface AppSidebarNavBaseItem {
  title: string;
  url: string;
  icon: LucideIcon;
  isActive: boolean;
}

export type AppSidebarNavLeafItem = AppSidebarNavBaseItem;

export interface AppSidebarNavBranchItem extends AppSidebarNavBaseItem {
  items: AppSidebarNavSubItem[];
}

export type AppSidebarNavItem =
  | AppSidebarNavLeafItem
  | AppSidebarNavBranchItem;

export interface AppSidebarNavSection {
  title: string;
  items: AppSidebarNavItem[];
}

function getAdminNavItems(
  pathname: string,
  role: User["role"],
): AppSidebarNavItem[] {
  return [
    {
      title: "Dashboard",
      url: "/admin/dashboard",
      icon: Home,
      isActive: pathname === "/admin/dashboard",
    },
    {
      title: "Actividades",
      url: "/admin/activity",
      icon: Activity,
      isActive: pathname.startsWith("/admin/activity"),
    },
    {
      title: "Casos",
      url: "/admin/cases",
      icon: Briefcase,
      isActive: pathname.startsWith("/admin/cases"),
      items: [
        {
          title: "Principales",
          url: "/admin/cases",
          isActive:
            pathname === "/admin/cases" ||
            (pathname.startsWith("/admin/cases/") &&
              !pathname.startsWith("/admin/cases/sub-cases")),
        },
        {
          title: "Sub-casos",
          url: "/admin/cases/sub-cases",
          isActive:
            pathname === "/admin/cases/sub-cases" ||
            pathname.startsWith("/admin/cases/sub-cases/"),
        },
      ],
    },
    {
      title: "Personas",
      url: "/admin/persons",
      icon: Users,
      isActive: pathname.startsWith("/admin/persons"),
      items: [
        {
          title: "Clientes",
          url: "/admin/persons/clients",
          isActive: pathname === "/admin/persons/clients",
        },
        {
          title: "Abogados",
          url: "/admin/persons/lawyers",
          isActive: pathname === "/admin/persons/lawyers",
        },
        ...(canManageAdminUsers(role)
          ? [
              {
                title: "Usuarios",
                url: "/admin/persons/users",
                isActive: pathname === "/admin/persons/users",
              },
            ]
          : []),
      ],
    },
    {
      title: "Leads",
      url: "/admin/leads",
      icon: ShieldUser,
      isActive: pathname.startsWith("/admin/leads"),
    },
    {
      title: "Programación",
      url: "/admin/scheduling",
      icon: CalendarDays,
      isActive: pathname.startsWith("/admin/scheduling"),
      items: [
        {
          title: "Calendario",
          url: "/admin/scheduling",
          isActive: pathname === "/admin/scheduling",
        },
        {
          title: "Guardias",
          url: "/admin/scheduling/guards",
          isActive: pathname === "/admin/scheduling/guards",
        },
        {
          title: "Disponibilidades",
          url: "/admin/scheduling/availabilities",
          isActive: pathname === "/admin/scheduling/availabilities",
        },
      ],
    },
    {
      title: "Finanzas",
      url: "/admin/finance/invoices",
      icon: DollarSign,
      isActive: pathname.startsWith("/admin/finance"),
      items: [
        {
          title: "Tesorería",
          url: "/admin/finance/treasury",
          isActive: pathname === "/admin/finance/treasury",
        },
        {
          title: "Facturas",
          url: "/admin/finance/invoices",
          isActive: pathname === "/admin/finance/invoices",
        },
        {
          title: "Pagos",
          url: "/admin/finance/payments",
          isActive: pathname === "/admin/finance/payments",
        },
        {
          title: "Presupuestos",
          url: "/admin/finance/estimates",
          isActive: pathname === "/admin/finance/estimates",
        },
        {
          title: "Métodos de Pago",
          url: "/admin/finance/payment-methods",
          isActive: pathname === "/admin/finance/payment-methods",
        },
        {
          title: "Bancos",
          url: "/admin/finance/banks",
          isActive: pathname === "/admin/finance/banks",
        },
        {
          title: "Cuentas",
          url: "/admin/finance/accounts",
          isActive: pathname === "/admin/finance/accounts",
        },
      ],
    },
    {
      title: "Materias",
      url: "/admin/subjects",
      icon: BookOpen,
      isActive: pathname.startsWith("/admin/subjects"),
    },
    {
      title: "Planes",
      url: "/admin/plans",
      icon: CreditCard,
      isActive: pathname.startsWith("/admin/plans"),
    },
  ];
}

function getLawyerNavItems(pathname: string): AppSidebarNavItem[] {
  return [
    {
      title: "Casos",
      url: "/lawyer/cases",
      icon: Briefcase,
      isActive:
        pathname.startsWith("/lawyer/cases") ||
        pathname === "/lawyer/dashboard",
    },
    {
      title: "Presupuestos",
      url: "/lawyer/estimates",
      icon: DollarSign,
      isActive: pathname.startsWith("/lawyer/estimates"),
    },
  ];
}

function getClientNavItems(pathname: string): AppSidebarNavItem[] {
  return [
    {
      title: "Casos",
      url: "/client/cases",
      icon: Briefcase,
      isActive: pathname.startsWith("/client/cases") || pathname === "/client",
      items: [
        {
          title: "Bandeja",
          url: "/client/cases",
          isActive:
            pathname === "/client" ||
            pathname === "/client/cases" ||
            (pathname.startsWith("/client/cases/") &&
              !pathname.startsWith("/client/cases/new")),
        },
        {
          title: "Historial",
          url: "/client/history",
          isActive: pathname === "/client/history",
        },
        {
          title: "Nueva solicitud",
          url: "/client/cases/new",
          isActive: pathname === "/client/cases/new",
        },
      ],
    },
    {
      title: "Finanzas",
      url: "/client/billing",
      icon: DollarSign,
      isActive: pathname.startsWith("/client/billing"),
    },
  ];
}

export function getAppSidebarSections(
  pathname: string,
  role: User["role"],
): AppSidebarNavSection[] {
  const sections: AppSidebarNavSection[] = [];

  if (canAccessAdminPortal(role)) {
    sections.push({
      title: "Administración",
      items: getAdminNavItems(pathname, role),
    });
  }

  if (canAccessLawyerPortal(role)) {
    sections.push({
      title: "Portal Abogado",
      items: getLawyerNavItems(pathname),
    });
  }

  if (canAccessClientPortal(role)) {
    sections.push({
      title: "Portal Cliente",
      items: getClientNavItems(pathname),
    });
  }

  return sections;
}