import { redirect } from "next/navigation";
import { auth } from "@/shared/lib/auth";

export default async function Home() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  // TODO: Restaurar distinción por rol cuando el backend devuelva roles reales
  // if (session.user.role === "abogado") {
  //   redirect("/lawyer/dashboard");
  // }
  redirect("/admin/dashboard");
}
