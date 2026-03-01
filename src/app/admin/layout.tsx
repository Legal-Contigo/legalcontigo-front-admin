import { auth } from "@/shared/lib/auth";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { AppSidebar } from "@/features/shared/components";
import { SessionProvider } from "next-auth/react";
import { AuthSyncWrapper } from "@/shared/components/auth-sync-wrapper";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/shared/components/ui/sidebar";
import { Separator } from "@/shared/components/ui/separator";
import { Button } from "@/shared/components/ui/button";
import { Plus, Bell } from "lucide-react";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/shared/components/ui/breadcrumb"

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();
    const cookieStore = await cookies();
    const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";

    if (!session?.user) {
        redirect("/login");
    }

    // Nota: No bloqueamos por rol mientras el backend no asigne roles.
    // Cuando roles estén listos, descomentar:
    // if (session.user.role !== "master" && session.user.role !== "admin") {
    //     redirect("/login");
    // }

    return (
        <SessionProvider session={session}>
            <AuthSyncWrapper>
            <SidebarProvider
                defaultOpen={defaultOpen}
                style={
                    {
                        "--sidebar-width": "16rem",
                    } as React.CSSProperties
                }
            >
                <AppSidebar user={session.user} />
                <SidebarInset>
                    <header className="flex h-14 sm:h-16 shrink-0 items-center gap-2 border-b border-border/60 bg-card px-2 sm:px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
                        <div className="flex w-full items-center gap-2 px-1 sm:px-4">
                            <SidebarTrigger className="-ml-1 text-muted-foreground hover:text-foreground" />
                            <Separator orientation="vertical" className="mr-2 h-4" />
                            <Breadcrumb>
                                <BreadcrumbList>
                                    <BreadcrumbItem className="hidden md:block">
                                        <BreadcrumbLink href="#" className="text-muted-foreground hover:text-petroleo">LegalContigo</BreadcrumbLink>
                                    </BreadcrumbItem>
                                    <BreadcrumbSeparator className="hidden md:block" />
                                    <BreadcrumbItem>
                                        <BreadcrumbPage className="text-foreground font-medium">Admin Dashboard</BreadcrumbPage>
                                    </BreadcrumbItem>
                                </BreadcrumbList>
                            </Breadcrumb>
                            <div className="ml-auto flex items-center gap-1 sm:gap-2">
                                <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-9 sm:w-9 text-muted-foreground hover:text-petroleo">
                                    <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
                                </Button>
                                <Button size="sm" className="bg-petroleo hover:bg-petroleo/90 text-white shadow-sm h-8 sm:h-9 text-xs sm:text-sm">
                                    <Plus className="mr-1 h-4 w-4" />
                                    <span className="hidden sm:inline">Nuevo Caso</span>
                                    <span className="sm:hidden">Nuevo</span>
                                </Button>
                            </div>
                        </div>
                    </header>
                    <main className="flex-1 overflow-auto bg-background p-3 sm:p-4 md:p-6">
                        {children}
                    </main>
                </SidebarInset>
            </SidebarProvider>
            </AuthSyncWrapper>
        </SessionProvider>
    );
}
