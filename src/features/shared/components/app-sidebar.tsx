"use client";

import * as React from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/shared/components/ui/sidebar";
import { usePathname } from "next/navigation";
import type { User } from "@/shared/lib/types";
import Image from "next/image";
import Link from "next/link";
import { getDefaultRouteForRole } from "@/shared/lib/roles";

import { AppSidebarNavGroup } from "./app-sidebar-nav-group";
import { getAppSidebarSections } from "./app-sidebar-nav";
import { AppSidebarUserMenu } from "./app-sidebar-user-menu";

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  user: User;
}

export function AppSidebar({ user, ...props }: AppSidebarProps) {
  const pathname = usePathname();
  const defaultRoute = getDefaultRouteForRole(user.role);
  const sections = getAppSidebarSections(pathname, user.role);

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
        {sections.map((section) => (
          <AppSidebarNavGroup
            key={section.title}
            label={section.title}
            items={section.items}
          />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <AppSidebarUserMenu user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
