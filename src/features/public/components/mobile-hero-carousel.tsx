import { Award } from "lucide-react";
import Image from "next/image";

export function MobileHeroCarousel() {
  return (
    <div className="relative flex flex-col justify-center overflow-hidden py-2">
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
          <Award className="mr-1.5 inline h-3 w-3 -translate-y-px" />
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
  );
}
