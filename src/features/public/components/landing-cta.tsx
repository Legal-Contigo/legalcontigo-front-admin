import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

export function LandingCta() {
  return (
    <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
      <div className="mx-auto max-w-7xl rounded-[2.25rem] border border-gold/20 bg-gradient-to-r from-[#0a1516] via-[#102022] to-[#0d1819] px-6 py-12 shadow-2xl shadow-black/25 sm:px-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-gold/80">Afiliate hoy</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Activa tu respaldo legal sin depender de un formulario largo</h2>
            <p className="mt-4 text-base leading-8 text-white/70">Haz tu registro, revisa el plan que mejor encaja contigo y deja que el equipo de Legal Contigo tome contacto para activar tu cobertura.</p>
          </div>
          <Button asChild size="lg" className="h-12 rounded-full bg-gold px-6 text-[#081112] hover:bg-gold/90">
            <Link href="/register">
              Ir a registro
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
