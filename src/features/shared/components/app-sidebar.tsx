"use client";

import * as React from "react";
import {
  Briefcase,
  Users,
  Home,
  LogOut,
  CalendarDays,
  CreditCard,
  BookOpen,
  ChevronRight,
  DollarSign,
  ShieldUser,
} from "lucide-react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/shared/components/ui/collapsible";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/shared/components/ui/sidebar";
import { signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import type { User } from "@/shared/lib/types";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/shared/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import Image from "next/image";
import Link from "next/link";
import {
  canAccessAdminPortal,
  canAccessClientPortal,
  canAccessLawyerPortal,
  canManageAdminUsers,
  getDefaultRouteForRole,
  getRoleLabel,
} from "@/shared/lib/roles";

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  user: User;
}

export function AppSidebar({ user, ...props }: AppSidebarProps) {
  const pathname = usePathname();
  const defaultRoute = getDefaultRouteForRole(user.role);
  const showAdmin = canAccessAdminPortal(user.role);
  const showLawyer = canAccessLawyerPortal(user.role);
  const showClient = canAccessClientPortal(user.role);

  const adminNavItems = [
    {
      title: "Dashboard",
      url: "/admin/dashboard",
      icon: Home,
      isActive: pathname === "/admin/dashboard",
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
        },
        {
          title: "Abogados",
          url: "/admin/persons/lawyers",
        },
        ...(canManageAdminUsers(user.role)
          ? [
              {
                title: "Usuarios",
                url: "/admin/persons/users",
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
        },
        {
          title: "Guardias",
          url: "/admin/scheduling/guards",
        },
        {
          title: "Disponibilidades",
          url: "/admin/scheduling/availabilities",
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
          title: "Facturas",
          url: "/admin/finance/invoices",
        },
        {
          title: "Pagos",
          url: "/admin/finance/payments",
        },
        {
          title: "Presupuestos",
          url: "/admin/finance/estimates",
        },
        {
          title: "Métodos de Pago",
          url: "/admin/finance/payment-methods",
        },
        {
          title: "Bancos",
          url: "/admin/finance/banks",
        },
        {
          title: "Cuentas",
          url: "/admin/finance/accounts",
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

  const lawyerNavItems = [
    {
      title: "Casos",
      url: "/lawyer/cases",
      icon: Briefcase,
      isActive: pathname.startsWith("/lawyer/cases") || pathname === "/lawyer/dashboard",
      items: [
        {
          title: "Activos",
          url: "/lawyer/cases",
          isActive:
            pathname === "/lawyer/cases" ||
            pathname === "/lawyer/dashboard" ||
            pathname.startsWith("/lawyer/cases/"),
        },
        {
          title: "Historial",
          url: "/lawyer/history",
          isActive: pathname === "/lawyer/history",
        },
      ],
    },
    {
      title: "Presupuestos",
      url: "/lawyer/estimates",
      icon: DollarSign,
      isActive: pathname.startsWith("/lawyer/estimates"),
    },
  ];

  const clientNavItems = [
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

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href={defaultRoute}>
                <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg overflow-hidden">
                  <Image
                    src="/isotipo.png"
                    alt="Legal Contigo"
                    width={32}
                    height={32}
                    className="size-8 object-contain"
                  />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-bold text-white">Legal</span>
                  <span className="truncate font-semibold text-gold">
                    Contigo
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {showAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-[10px] uppercase tracking-widest text-sidebar-foreground/50 font-semibold">
              Administración
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {adminNavItems.map((item) =>
                  item.items ? (
                    <Collapsible
                      key={item.title}
                      asChild
                      defaultOpen={item.isActive}
                      className="group/collapsible"
                    >
                      <SidebarMenuItem>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton
                            tooltip={item.title}
                            isActive={item.isActive}
                          >
                            <item.icon
                              className={item.isActive ? "text-gold" : ""}
                            />
                            <span>{item.title}</span>
                            <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <SidebarMenuSub>
                            {item.items.map((subItem) => (
                              <SidebarMenuSubItem key={subItem.title}>
                                <SidebarMenuSubButton
                                  asChild
                                  isActive={
                                    "isActive" in subItem
                                      ? subItem.isActive
                                      : pathname === subItem.url
                                  }
                                >
                                  <Link href={subItem.url}>
                                    <span>{subItem.title}</span>
                                  </Link>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            ))}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </SidebarMenuItem>
                    </Collapsible>
                  ) : (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={item.isActive}
                        tooltip={item.title}
                      >
                        <Link href={item.url}>
                          <item.icon
                            className={item.isActive ? "text-gold" : ""}
                          />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ),
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {showLawyer && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-[10px] uppercase tracking-widest text-sidebar-foreground/50 font-semibold">
              Portal Abogado
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {lawyerNavItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={item.isActive}
                      tooltip={item.title}
                    >
                      <Link href={item.url}>
                        <item.icon
                          className={item.isActive ? "text-gold" : ""}
                        />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {showClient && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-[10px] uppercase tracking-widest text-sidebar-foreground/50 font-semibold">
              Portal Cliente
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {clientNavItems.map((item) =>
                  item.items ? (
                    <Collapsible
                      key={item.title}
                      asChild
                      defaultOpen={item.isActive}
                      className="group/collapsible"
                    >
                      <SidebarMenuItem>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton
                            tooltip={item.title}
                            isActive={item.isActive}
                          >
                            <item.icon
                              className={item.isActive ? "text-gold" : ""}
                            />
                            <span>{item.title}</span>
                            <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <SidebarMenuSub>
                            {item.items.map((subItem) => (
                              <SidebarMenuSubItem key={subItem.title}>
                                <SidebarMenuSubButton asChild isActive={subItem.isActive}>
                                  <Link href={subItem.url}>
                                    <span>{subItem.title}</span>
                                  </Link>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            ))}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </SidebarMenuItem>
                    </Collapsible>
                  ) : (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={item.isActive}
                        tooltip={item.title}
                      >
                        <Link href={item.url}>
                          <item.icon
                            className={item.isActive ? "text-gold" : ""}
                          />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ),
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* <SidebarGroup>
                    <SidebarGroupLabel className="text-[10px] uppercase tracking-widest text-sidebar-foreground/50 font-semibold">
                        Configuración
                    </SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {configItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={item.isActive}
                                        tooltip={item.title}
                                    >
                                        <a href={item.url}>
                                            <item.icon />
                                            <span>{item.title}</span>
                                        </a>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup> */}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  id="sidebar-user-menu-button"
                  className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                >
                  <Avatar className="h-8 w-8 rounded-lg border border-gold/30">
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback className="rounded-lg bg-gold/20 text-gold text-xs font-semibold">
                      {user.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold text-white">
                      {user.name}
                    </span>
                    <span className="truncate text-xs text-sidebar-foreground/60 capitalize">
                      {getRoleLabel(user.role)}
                    </span>
                  </div>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                side="bottom"
                align="end"
                sideOffset={4}
              >
                <DropdownMenuItem
                  onClick={() => signOut({ callbackUrl: "/login" })}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Cerrar Sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
