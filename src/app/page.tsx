import { redirect } from "next/navigation";
import { auth } from "@/shared/lib/auth";

export default async function Home() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  // Redirect based on role
  if (session.user.role === "master" || session.user.role === "admin") {
    redirect("/admin/dashboard");
  } else {
    redirect("/lawyer/dashboard");
  }
}
