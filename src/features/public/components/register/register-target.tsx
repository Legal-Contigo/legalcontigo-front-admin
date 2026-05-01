import { ShieldCheck, Users, Zap } from "lucide-react";

export function RegisterTarget() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-gold/80">
          Para todos
        </p>
        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          ¿Esto es para ti?
        </h2>
        <p className="mt-6 text-lg leading-8 text-white/75">
          Es para todos los ciudadanos. Estar respaldado por un abogado ya no es una opcion, sino una <span className="font-semibold text-white">necesidad</span>.
        </p>
      </div>

      <div className="mx-auto mt-12 grid max-w-4xl gap-6 sm:grid-cols-3">
        <div className="rounded-[2rem] border border-gold/20 bg-gradient-to-b from-gold/[0.08] to-transparent p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/25 bg-gold/10">
            <ShieldCheck className="h-6 w-6 text-gold" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-white">Respaldo 24/7</h3>
          <p className="mt-2 text-sm leading-6 text-white/60">
            Obtén tu respaldo legal a un precio de oportunidad, accesible desde cualquier lugar.
          </p>
        </div>

        <div className="rounded-[2rem] border border-gold/20 bg-gradient-to-b from-gold/[0.08] to-transparent p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/25 bg-gold/10">
            <Users className="h-6 w-6 text-gold" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-white">Abogados reales</h3>
          <p className="mt-2 text-sm leading-6 text-white/60">
            Aqui no usamos inteligencia artificial. Te conectamos con abogados verificados y reales.
          </p>
        </div>

        <div className="rounded-[2rem] border border-gold/20 bg-gradient-to-b from-gold/[0.08] to-transparent p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/25 bg-gold/10">
            <Zap className="h-6 w-6 text-gold" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-white">Soluciones agiles</h3>
          <p className="mt-2 text-sm leading-6 text-white/60">
            Garantizamos soluciones efectivas que te ahorran tiempo, dinero y preocupaciones.
          </p>
        </div>
      </div>
    </section>
  );
}
