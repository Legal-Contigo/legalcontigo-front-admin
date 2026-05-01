import { Award } from "lucide-react";
import { PreRegisterForm } from "../pre-register-form";
import { CUPOS_PLACEHOLDER } from "./register-content";

export function RegisterFormSection() {
  return (
    <section id="formulario" className="scroll-mt-20">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-xl">
          {/* CTA header */}
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex w-fit items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5">
              <Award className="h-4 w-4 text-gold" />
              <span className="text-xs font-semibold uppercase tracking-widest text-gold">
                Oferta de lanzamiento
              </span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Obtén un contrato visado <span className="text-gold">GRATIS</span>
            </h2>
            <p className="mt-3 text-base text-white/65">
              Se una de las primeras {CUPOS_PLACEHOLDER} personas en activar su respaldo legal.
            </p>
          </div>

          {/* Form card */}
          <div className="rounded-2xl border border-border bg-card px-5 py-6 shadow-2xl shadow-black/20 sm:px-6">
            <div className="mb-5">
              <h3 className="text-xl font-bold text-foreground">Reclama tu beneficio</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Completa el formulario y un asesor se comunicara contigo para activar tu contrato visado gratuito.
              </p>
            </div>
            <PreRegisterForm />
          </div>
        </div>
      </div>
    </section>
  );
}
