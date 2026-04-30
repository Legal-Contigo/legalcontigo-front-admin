import { redirect } from "next/navigation";
import { PublicLandingPage } from "@/features/public/components";
import { auth } from "@/shared/lib/auth";

export default async function Home() {
  const session = await auth();

  if (session?.user) {
    redirect("/admin/dashboard");
  }

  return <PublicLandingPage />;
}
