"use client";

import { ArrowDown } from "lucide-react";
import { useScrollTo } from "@/features/public/hooks/use-scroll-to";

export function RegisterVideo() {
  const scrollTo = useScrollTo();

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        {/* Text side */}
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-gold/80">
            Conoce nuestra propuesta
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Planes de Cobertura Legal y Asesoria Inmediata
          </h2>
          <p className="mt-6 text-base leading-8 text-white/70">
            Unete a la primera red de afiliacion legal en Venezuela y camina con el respaldo de todo un escritorio juridico a tu disposicion, ahora directo desde nuestra app movil.
          </p>
          <div className="mt-8">
            <a
              href="#formulario"
              onClick={(e) => scrollTo(e, "#formulario")}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-6 text-base font-bold text-[#081112] shadow-lg shadow-gold/20 transition-all hover:bg-gold/90"
            >
              Quiero afiliarme y obtener todos los beneficios
              <ArrowDown className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Video side */}
        <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-black/25 p-5 shadow-2xl shadow-black/25 backdrop-blur-sm">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(208,186,147,0.18),transparent_45%)]" />
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
            <iframe
              className="absolute inset-0 h-full w-full"
              src="https://www.youtube.com/embed/DTTxE2MI-u8?rel=0&modestbranding=1"
              title="Video presentativo de Legal Contigo"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
}
