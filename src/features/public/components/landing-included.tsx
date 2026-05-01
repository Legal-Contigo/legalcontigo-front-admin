import { includedFeaturesDetailed } from "@/features/public/lib/landing-content";

export function LandingIncluded() {
  return (
    <section id="contenido" className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8 lg:pt-24">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-gold/80">Que incluye</p>
        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Abogado real, servicios clave y acompanamiento segun tu afiliacion
        </h2>
        <p className="mt-6 text-base leading-8 text-white/70">
          Desde la app accedes a un abogado real y a servicios pensados para prevenir riesgos, responder emergencias y ordenar decisiones legales con mas criterio.
        </p>
      </div>

      {/* Timeline */}
      <div className="relative mx-auto mt-14 max-w-3xl">
        {/* Vertical line */}
        <div className="absolute left-5 top-0 h-full w-px bg-gradient-to-b from-gold/40 via-gold/20 to-transparent md:left-1/2 md:-translate-x-px" />

        <div className="space-y-8">
          {includedFeaturesDetailed.map((feature, idx) => {
            const Icon = feature.icon;
            const isRight = idx % 2 === 1;

            return (
              <div
                key={feature.title}
                className={`relative flex items-start gap-6 md:gap-0 ${
                  isRight ? "md:flex-row-reverse" : ""
                }`}
              >
                {/* Dot */}
                <div className="absolute left-5 top-6 z-10 flex h-3 w-3 -translate-x-1/2 items-center justify-center md:left-1/2">
                  <div className="animate-pulse-dot h-3 w-3 rounded-full border-2 border-gold bg-[#0d191a]" />
                </div>

                {/* Spacer for left side on mobile */}
                <div className="w-10 shrink-0 md:hidden" />

                {/* Card */}
                <div
                  className={`group w-full rounded-[2rem] border border-white/10 bg-white/[0.03] p-6 transition-all duration-300 hover:border-gold/30 hover:bg-white/[0.06] hover:shadow-[0_0_30px_rgba(208,186,147,0.08)] md:w-[calc(50%-2rem)] ${
                    isRight ? "md:mr-auto md:ml-0" : "md:ml-auto md:mr-0"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold/20 bg-gold/10 text-gold transition-colors duration-300 group-hover:bg-gold/20">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-white">{feature.title}</h3>
                      <p className="mt-1.5 text-sm leading-6 text-white/60">{feature.description}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
