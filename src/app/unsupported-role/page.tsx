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
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-6">
      {/* Efectos de fondo para estética premium */}
      <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-amber-500/5 blur-3xl" />

      <Card className="relative z-10 w-full max-w-lg overflow-hidden border-slate-800 bg-slate-900/40 backdrop-blur-xl text-slate-100 shadow-2xl">
        {/* Gradiente superior sofisticado */}
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-red-500 to-indigo-600" />
        
        <CardHeader className="pt-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/10 text-amber-500 ring-8 ring-amber-500/5">
            <ShieldAlert className="h-8 w-8 animate-pulse" />
          </div>
          <CardTitle className="bg-gradient-to-r from-slate-100 via-slate-200 to-slate-400 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
            Acceso Restringido
          </CardTitle>
          <CardDescription className="text-slate-400 font-medium mt-1">
            Tu rol de {roleName} no está soportado en este panel administrativo
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4 text-center px-8 text-sm text-slate-300">
          <p className="leading-relaxed">
            Te informamos que las funcionalidades de este portal correspondientes a <span className="font-semibold text-slate-100">{roleName}s</span> fueron migradas por completo a una nueva plataforma dedicada e independiente.
          </p>
          <div className="rounded-lg border border-slate-800/80 bg-slate-950/40 p-4 text-left">
            <p className="font-medium text-slate-200 mb-1 flex items-center gap-1.5">
              ¿Qué significa esto?
            </p>
            <p className="text-xs text-slate-400 leading-normal">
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
              className="w-full bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 text-slate-200 border border-slate-700 transition-all duration-300"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Cerrar sesión
            </Button>
          </form>
          <p className="text-center text-[10px] text-slate-500">
            LegalContigo &copy; {new Date().getFullYear()} — Plataforma Corporativa
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
