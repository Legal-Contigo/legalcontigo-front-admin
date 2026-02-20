"use client"

import * as React from "react"
import {
    Briefcase,
    Users,
    Home,
    LogOut,
    Scale,
    Settings2
} from "lucide-react"

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarRail,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
} from "@/shared/components/ui/sidebar"
import { signOut } from "next-auth/react"
import { usePathname } from "next/navigation"
import type { User } from "@/shared/lib/types"
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/components/ui/dropdown-menu"

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
    user: User
}

export function AppSidebar({ user, ...props }: AppSidebarProps) {
    const pathname = usePathname()
    const isAdmin = user.role === "master" || user.role === "admin"

    const navItems = isAdmin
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
                                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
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
                <SidebarMenu className="mt-4 px-2">
                    {navItems.map((item) => (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton
                                asChild
                                isActive={item.isActive}
                                tooltip={item.title}
                                className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                            >
                                <a href={item.url}>
                                    <item.icon />
                                    <span>{item.title}</span>
                                </a>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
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
                                    <Avatar className="h-8 w-8 rounded-lg">
                                        <AvatarImage src={user.avatar} alt={user.name} />
                                        <AvatarFallback className="rounded-lg">
                                            {user.name.split(" ").map((n) => n[0]).join("").toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="grid flex-1 text-left text-sm leading-tight">
                                        <span className="truncate font-semibold">{user.name}</span>
                                        <span className="truncate text-xs capitalize">{user.role}</span>
                                    </div>
                                    <Settings2 className="ml-auto size-4" />
                                </SidebarMenuButton>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                                side="bottom"
                                align="end"
                                sideOffset={4}
                            >
                                <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/login" })}>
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
    )
}
