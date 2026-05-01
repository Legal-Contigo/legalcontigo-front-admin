import { AlertTriangle } from "lucide-react";
import { registerScenarios } from "./register-content";

export function RegisterScenarios() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-gold/80">
          Situaciones reales
        </p>
        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          ¿Te suena familiar alguno de estos escenarios?
        </h2>
      </div>

      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        {registerScenarios.map((scenario) => (
          <div
            key={scenario}
            className="group flex items-start gap-3 rounded-2xl border border-red-500/15 bg-red-500/[0.04] p-4 transition-all duration-300 hover:border-red-500/30 hover:bg-red-500/[0.08]"
          >
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-red-500/25 bg-red-500/10">
              <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
            </div>
            <p className="text-sm leading-6 text-white/75">{scenario}</p>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-10 max-w-2xl rounded-[2rem] border border-gold/20 bg-gradient-to-r from-gold/[0.08] via-transparent to-gold/[0.08] p-6 text-center">
        <p className="text-lg font-semibold leading-8 text-white">
          En Legal Contigo resolvemos problemas reales con abogados reales, al alcance de tu bolsillo.
        </p>
      </div>
    </section>
  );
}
