import { servicePillars } from "@/features/public/lib/landing-content";

export function RegisterPillars() {
  return (
    <section className="border-y border-white/10 bg-black/15">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-3">
          {servicePillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.title}
                className="group rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-xl shadow-black/20 transition-all duration-300 hover:border-gold/25 hover:bg-white/[0.07]"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/20 bg-black/20 text-gold transition-colors duration-300 group-hover:bg-gold/15">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-xl font-semibold text-white">{pillar.title}</h3>
                <p className="mt-3 text-sm leading-7 text-white/65">{pillar.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
