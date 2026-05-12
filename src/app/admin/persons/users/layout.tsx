import { auth } from "@/shared/lib/auth";
import { canManageAdminUsers, getDefaultRouteForRole } from "@/shared/lib/roles";
import { redirect } from "next/navigation";

interface AdminUsersLayoutProps {
  children: React.ReactNode;
}

export default async function AdminUsersLayout({
  children,
}: AdminUsersLayoutProps) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (!canManageAdminUsers(session.user.role)) {
    redirect(getDefaultRouteForRole(session.user.role));
  }

  return children;
}