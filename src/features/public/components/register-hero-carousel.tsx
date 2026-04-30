import { Award, Scale, ShieldCheck } from "lucide-react";
import Image from "next/image";

export function RegisterHeroCarousel() {
  return (
    <div className="relative z-10 mx-auto flex h-full w-full max-w-lg flex-col">
      <div className="flex flex-1 flex-col justify-center">
        <div className="mb-4 flex w-fit flex-col items-center gap-2 rounded-2xl border border-gold/10 bg-[#003A3F] p-3 shadow-lg shadow-black/20">
          <Image
            src="/imagotipo.png"
            alt="Legal Contigo"
            width={160}
            height={40}
            className="object-contain"
            priority
          />
          <div className="flex w-full items-center justify-center rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-[11px] font-semibold text-gold backdrop-blur-sm">
            <Award className="mr-1.5 h-3.5 w-3.5" />
            Oferta de lanzamiento
          </div>
        </div>

        <h1 className="max-w-[32rem] text-[2rem] xl:text-[2.75rem] font-bold leading-[1.05] text-white tracking-tight">
          Obten un contrato
          <br />
          visado <span className="text-gold">GRATIS</span>
        </h1>

        <p className="mt-3 max-w-lg text-sm text-white/75 leading-relaxed">
          Activa tu respaldo legal con un equipo experto. Esta invitacion aplica para las primeras
          <span className="font-semibold text-white"> 200 personas</span> que completen su registro.
        </p>

        <div className="mt-5 grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 backdrop-blur-sm">
            <p className="text-lg font-bold text-white">24h</p>
            <p className="mt-0.5 text-[11px] leading-tight text-white/65">Tiempo contacto</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 backdrop-blur-sm">
            <p className="text-lg font-bold text-white">200</p>
            <p className="mt-0.5 text-[11px] leading-tight text-white/65">Cupos promocionales</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 backdrop-blur-sm">
            <p className="text-lg font-bold text-white">100%</p>
            <p className="mt-0.5 text-[11px] leading-tight text-white/65">Soporte integral</p>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <div className="flex items-start gap-3 text-white/80">
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-gold/25 bg-gold/10">
              <ShieldCheck className="h-4 w-4 text-gold" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Asesoria juridica confiable</p>
              <p className="text-xs leading-snug text-white/60">Soporte en materia civil, mercantil y laboral.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 text-white/80">
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-gold/25 bg-gold/10">
              <Scale className="h-4 w-4 text-gold" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Tramites rapidos y seguros</p>
              <p className="text-xs leading-snug text-white/60">Gestion contractual con enfoque empresarial.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="mt-4">
        <p className="text-[10px] text-white/40 tracking-wider">
          &copy; {new Date().getFullYear()} Legal Contigo SC. Todos los derechos reservados.
        </p>
      </div>
    </div>
  );
}
