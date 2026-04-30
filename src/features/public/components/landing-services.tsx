import { servicePillars, practiceAreas } from "@/features/public/lib/landing-content";

export function LandingServices() {
  return (
    <section id="servicios" className="border-y border-white/10 bg-black/15">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-gold/80">Servicios</p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Atencion legal escalable para decisiones delicadas y operaciones complejas</h2>
          <p className="mt-6 text-base leading-8 text-white/70">
            Sabemos que existen desafios que requieren una intervencion mas profunda. Para casos que exceden la cobertura de nuestros planes, ofrecemos servicios especializados con honorarios preferenciales para nuestros miembros.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {servicePillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article key={pillar.title} className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-xl shadow-black/20">
                <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-gold/20 bg-black/20 text-gold">
                  {Icon && <Icon className="h-6 w-6" />}
                </div>
                <h3 className="mt-5 text-xl font-semibold text-white">{pillar.title}</h3>
                <p className="mt-3 text-sm leading-7 text-white/65">{pillar.description}</p>
              </article>
            );
          })}
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
          {practiceAreas.map((area) => {
            const Icon = area.icon;
            return (
              <article key={area.title} className="rounded-[2rem] border border-white/10 bg-[#0d191a] p-5 shadow-lg shadow-black/20">
                <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/5 text-gold">
                  {Icon && <Icon className="h-6 w-6" />}
                </div>
                <h3 className="mt-5 text-lg font-semibold text-white">{area.title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/60">{area.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
