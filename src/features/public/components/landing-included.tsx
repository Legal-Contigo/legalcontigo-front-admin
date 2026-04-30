import Image from "next/image";
import { Check } from "lucide-react";
import { includedFeatures } from "@/features/public/lib/landing-content";

export function LandingIncluded() {
  return (
    <section id="contenido" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center">
        <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#0d191a] via-[#112123] to-[#0a1314] p-6 shadow-2xl shadow-black/25">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-gold/80">Que incluye</p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white">Abogado real, servicios clave y acompanamiento segun tu afiliacion</h2>
          <p className="mt-4 text-base leading-8 text-white/70">Desde la app accedes a un abogado real y a servicios pensados para prevenir riesgos, responder emergencias y ordenar decisiones legales con mas criterio.</p>
          <div className="relative mx-auto mt-8 aspect-[4/5] w-full max-w-sm">
            <Image src="/landing/movil.png" alt="Aplicacion movil de Legal Contigo" fill className="object-contain" sizes="(max-width: 1024px) 80vw, 360px" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {includedFeatures.map((feature) => (
            <div key={feature} className="flex gap-4 rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-gold">
                <Check className="h-4 w-4" />
              </span>
              <p className="text-sm leading-6 text-white/75">{feature}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
