import { redirect } from "next/navigation";
import { auth } from "@/shared/lib/auth";
import { getDefaultRouteForRole } from "@/shared/lib/roles";

export default async function Home() {
  const session = await auth();

  if (session?.user) {
    redirect(getDefaultRouteForRole(session.user.role));
  }

  redirect("/login");
}
