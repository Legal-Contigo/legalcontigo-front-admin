import { auth, signOut } from "@/shared/lib/auth";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { getDefaultRouteForRole, isUnsupportedRole } from "@/shared/lib/roles";
import { redirect } from "next/navigation";
import { ShieldAlert, LogOut } from "lucide-react";

export default async function UnsupportedRolePage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (!isUnsupportedRole(session.user.role)) {
    redirect(getDefaultRouteForRole(session.user.role));
  }

  const roleName = session.user.role === "abogado" ? "Abogado Asociado" : "Cliente";

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <Card className="w-full max-w-lg shadow-lg border border-border bg-card text-card-foreground overflow-hidden">
        {/* Línea decorativa superior usando un gradiente institucional */}
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600" />
        
        <CardHeader className="pt-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-500 ring-8 ring-amber-50/50 dark:ring-amber-950/10">
            <ShieldAlert className="h-8 w-8 animate-pulse" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-petroleo">
            Acceso Restringido
          </CardTitle>
          <CardDescription className="text-muted-foreground font-medium mt-1">
            Tu rol de {roleName} no está soportado en este panel administrativo
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4 px-8 text-sm text-muted-foreground">
          <p className="leading-relaxed text-center">
            Te informamos que las funcionalidades de este portal correspondientes a <span className="font-semibold text-foreground">{roleName}s</span> fueron migradas por completo a una nueva plataforma dedicada e independiente.
          </p>
          <div className="rounded-lg border border-border bg-muted/50 p-4">
            <p className="font-semibold text-foreground mb-1 flex items-center gap-1.5">
              ¿Qué significa esto?
            </p>
            <p className="text-xs text-muted-foreground leading-normal">
              Este sistema ahora está reservado exclusivamente para la administración interna de la firma. Los abogados y clientes deben gestionar sus casos, presupuestos y solicitudes a través del nuevo portal dedicado.
            </p>
          </div>
        </CardContent>
        
        <CardFooter className="flex flex-col gap-3 px-8 pb-8 pt-4">
          <form
            className="w-full"
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <Button 
              type="submit" 
              variant="outline"
              className="w-full text-muted-foreground hover:text-foreground transition-all duration-300"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Cerrar sesión
            </Button>
          </form>
          <p className="text-center text-[10px] text-muted-foreground">
            LegalContigo &copy; {new Date().getFullYear()} — Plataforma Corporativa
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
