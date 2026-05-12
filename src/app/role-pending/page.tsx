import { auth, signOut } from "@/shared/lib/auth";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { getDefaultRouteForRole } from "@/shared/lib/roles";
import { redirect } from "next/navigation";

export default async function RolePendingPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "sin_rol") {
    redirect(getDefaultRouteForRole(session.user.role));
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Tu cuenta todavía no tiene un rol asignado</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>
            Tu sesión está activa, pero el sistema no recibió un rol válido para
            decidir qué portal mostrarte.
          </p>
          <p>
            Cuando backend termine de asignar el rol correspondiente, vas a entrar
            automáticamente al portal correcto.
          </p>
        </CardContent>
        <CardFooter>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <Button type="submit" variant="outline">
              Cerrar sesión
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  );
}