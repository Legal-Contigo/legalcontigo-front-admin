import { PreRegisterForm } from "@/features/public/components/pre-register-form";
import { Award, BriefcaseBusiness, Clock3, Scale, ShieldCheck } from "lucide-react";
import Image from "next/image";

export default function PreRegisterPage() {
  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col lg:flex-row bg-background">
      <div className="hidden lg:flex lg:w-[52%] bg-petroleo-texture relative flex-col justify-center overflow-hidden px-12 xl:px-14 py-10 xl:py-12">
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
          <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-gold/8 blur-3xl" />
          <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-gold/6 blur-3xl" />
          <div className="absolute top-1/4 right-0 w-px h-32 bg-linear-to-b from-transparent via-gold/25 to-transparent" />
          <div className="absolute bottom-1/4 left-12 w-px h-24 bg-linear-to-b from-transparent via-gold/20 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-xl animate-fade-in">
          <div className="mb-6 flex w-fit flex-col items-center gap-4 rounded-2xl border border-gold/10 bg-[#003A3F] p-4 shadow-lg shadow-black/20">
            <Image
              src="/imagotipo.png"
              alt="Legal Contigo"
              width={210}
              height={52}
              className="object-contain"
              priority
            />

            <div className="flex w-full items-center justify-center rounded-full border border-gold/35 bg-gold/10 px-4 py-1.5 text-xs font-semibold text-gold backdrop-blur-sm">
              <Award className="mr-2 h-4 w-4" />
              Oferta de lanzamiento - cupos limitados
            </div>
          </div>

          <h1 className="text-[2.8rem] xl:text-5xl font-bold leading-[1.05] text-white tracking-tight">
            Obten un contrato
            <br />
            visado <span className="text-gold">GRATIS</span>
          </h1>

          <p className="mt-5 max-w-xl text-base text-white/75 leading-relaxed">
            Activa tu respaldo legal con un equipo experto. Esta invitacion aplica para las primeras
            <span className="font-semibold text-white"> 200 personas</span> que completen su registro.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3 backdrop-blur-sm">
              <p className="text-xl font-bold text-white">24h</p>
              <p className="mt-1 text-xs text-white/65">Tiempo estimado de contacto</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3 backdrop-blur-sm">
              <p className="text-xl font-bold text-white">200</p>
              <p className="mt-1 text-xs text-white/65">Registros promocionales</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3 backdrop-blur-sm">
              <p className="text-xl font-bold text-white">100%</p>
              <p className="mt-1 text-xs text-white/65">Acompanamiento profesional</p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <div className="flex items-start gap-3 text-white/80 animate-slide-in-left">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gold/25 bg-gold/10">
                <ShieldCheck className="h-4.5 w-4.5 text-gold" />
              </div>
              <div>
                <p className="font-semibold text-white">Asesoria juridica confiable</p>
                <p className="text-xs text-white/60">Soporte en materia civil, mercantil, laboral y mas.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-white/80 animate-slide-in-left">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gold/25 bg-gold/10">
                <Scale className="h-4.5 w-4.5 text-gold" />
              </div>
              <div>
                <p className="font-semibold text-white">Tramites rapidos y seguros</p>
                <p className="text-xs text-white/60">Gestion legal de contratos con enfoque empresarial.</p>
              </div>
            </div>
          </div>
        </div>

        <p className="absolute bottom-5 left-12 xl:left-14 text-[11px] text-white/30 tracking-wider">
          &copy; {new Date().getFullYear()} Legal Contigo SC. Todos los derechos reservados.
        </p>
      </div>

      <div className="w-full lg:w-[48%] flex flex-col items-center justify-center bg-background relative p-4 sm:p-6 lg:py-6">
        <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-petroleo via-gold-dark to-gold" />
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-28 right-0 h-64 w-64 rounded-full bg-gold/10 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-48 w-48 rounded-full bg-petroleo/10 blur-3xl" />
        </div>

        <div className="relative z-10 w-full max-w-[32rem] animate-fade-in-up">
          <div className="lg:hidden -mx-4 -mt-4 sm:-mx-6 sm:-mt-6 mb-4 rounded-b-3xl bg-petroleo-texture px-5 pt-5 pb-6 shadow-xl">
            <div className="mx-auto mb-4 flex w-fit flex-col items-center gap-3 rounded-2xl border border-gold/10 bg-[#003A3F] p-3.5">
              <Image
                src="/imagotipo.png"
                alt="Legal Contigo"
                width={170}
                height={44}
                className="object-contain"
                priority
              />

              <p className="mx-auto w-fit rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-[11px] font-semibold text-gold">
                Oferta de lanzamiento - cupos limitados
              </p>
            </div>

            <h1 className="text-center text-2xl font-bold leading-tight text-white">
              Contrato visado <span className="text-gold">GRATIS</span>
            </h1>
            <p className="mx-auto mt-2 max-w-xs text-center text-sm text-white/75">
              Registro anticipado para las primeras 200 personas.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                <p className="text-base font-semibold text-white">24h</p>
                <p className="text-[11px] text-white/60">Tiempo de contacto</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                <p className="text-base font-semibold text-white">200</p>
                <p className="text-[11px] text-white/60">Cupos promocionales</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border/70 bg-card px-4 py-5 sm:px-6 sm:py-6 shadow-2xl shadow-petroleo/8">
            <div className="mb-5">
              <h2 className="text-2xl sm:text-[1.75rem] font-bold text-foreground tracking-tight">Reclama tu beneficio</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Completa el formulario y un asesor se comunicara contigo para activar tu contrato visado gratuito.
              </p>
            </div>

            <div className="mb-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
              <div className="rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-center">
                <BriefcaseBusiness className="mx-auto h-4 w-4 text-petroleo" />
                <p className="mt-1 text-xs text-muted-foreground">Perfil empresarial</p>
              </div>
              <div className="rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-center">
                <Clock3 className="mx-auto h-4 w-4 text-petroleo" />
                <p className="mt-1 text-xs text-muted-foreground">Respuesta agil</p>
              </div>
              <div className="rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-center col-span-2 sm:col-span-1">
                <ShieldCheck className="mx-auto h-4 w-4 text-petroleo" />
                <p className="mt-1 text-xs text-muted-foreground">Datos protegidos</p>
              </div>
            </div>

            <PreRegisterForm />
          </div>
        </div>
      </div>
    </div>
  );
}
