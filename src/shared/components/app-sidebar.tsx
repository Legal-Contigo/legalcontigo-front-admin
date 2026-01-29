"use client"

import * as React from "react"
import {
  Briefcase,
  Home,
  Scale,
  Users
} from "lucide-react"

import { NavMain } from "@/shared/components/nav-main"
import { NavUser } from "@/shared/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/shared/components/ui/sidebar"
import { usePathname } from "next/navigation"
import type { User } from "@/shared/lib/types"

export function AppSidebar({ user, ...props }: React.ComponentProps<typeof Sidebar> & { user: User }) {
  const pathname = usePathname()
  const isMaster = user.role === "master"

  const navItems = isMaster
    ? [
      {
        title: "Dashboard",
        url: "/admin/dashboard",
        icon: Home,
        isActive: pathname === "/admin/dashboard",
      },
      {
        title: "Todos los Casos",
        url: "/admin/cases",
        icon: Briefcase,
        isActive: pathname.startsWith("/admin/cases"),
      },
      {
        title: "Abogados",
        url: "/admin/lawyers",
        icon: Users,
        isActive: pathname.startsWith("/admin/lawyers"),
      },
    ]
    : [
      {
        title: "Mi Bandeja",
        url: "/lawyer/dashboard",
        icon: Home,
        isActive: pathname === "/lawyer/dashboard",
      },
      {
        title: "Mis Casos",
        url: "/lawyer/cases",
        icon: Briefcase,
        isActive: pathname.startsWith("/lawyer/cases"),
      },
    ]

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href="#">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <Scale className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">LegalContigo</span>
                  <span className="truncate text-xs">Administración</span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navItems} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
