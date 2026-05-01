"use client";

import { Award, Flame } from "lucide-react";
import { useScrollTo } from "@/features/public/hooks/use-scroll-to";
import { CUPOS_PLACEHOLDER } from "./register-content";

export function RegisterHero() {
  const scrollTo = useScrollTo();

  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-petroleo-texture">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-20 left-1/2 h-72 w-[600px] -translate-x-1/2 rounded-full bg-gold/10 blur-[100px]" />
      </div>

      <div className="relative mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-20 lg:py-24">
        {/* Urgency badge */}
        <div className="mx-auto mb-6 flex w-fit items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-2 shadow-lg shadow-gold/10">
          <Flame className="h-4 w-4 text-gold" />
          <span className="text-sm font-bold uppercase tracking-widest text-gold">
            ¡Solo {CUPOS_PLACEHOLDER} cupos disponibles!
          </span>
          <Flame className="h-4 w-4 text-gold" />
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
          Obtén tu contrato visado{" "}
          <span className="text-gold">totalmente GRATIS</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-white/70">
          Redefiniendo el ejercicio del Derecho en Venezuela
        </p>

        {/* Cupo counter */}
        <div className="mx-auto mt-8 max-w-sm">
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/30 p-5 backdrop-blur-sm">
            <div className="flex items-center justify-center gap-2">
              <Award className="h-5 w-5 text-gold" />
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-gold/80">
                Cupos limitados
              </p>
            </div>
            <p className="mt-3 text-5xl font-bold text-white">{CUPOS_PLACEHOLDER}</p>
            <p className="mt-1 text-sm text-white/50">cupos restantes de 200</p>
            {/* Progress bar */}
            <div className="mx-auto mt-4 h-2 max-w-[200px] overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-gold to-gold-dark transition-all duration-1000"
                style={{ width: `${((200 - CUPOS_PLACEHOLDER) / 200) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-8">
          <a
            href="#formulario"
            onClick={(e) => scrollTo(e, "#formulario")}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-8 text-base font-bold text-[#081112] shadow-lg shadow-gold/20 transition-all hover:bg-gold/90 hover:shadow-xl hover:shadow-gold/30"
          >
            Quiero mi cupo ahora
          </a>
        </div>
      </div>
    </section>
  );
}
