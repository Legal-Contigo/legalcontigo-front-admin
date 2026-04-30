import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Scale } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { heroStats, legalBranches } from "@/features/public/lib/landing-content";

export function LandingHero() {
  return (
    <section className="bg-petroleo-texture border-b border-white/10">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:px-8 lg:py-24">
        <div className="animate-slide-in-left">
          <p className="inline-flex rounded-full border border-gold/20 bg-gold/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-gold/85">
            Primera red de afiliacion legal en Venezuela
          </p>

          <h1 className="mt-6 max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-5xl xl:text-6xl">
            Planes de <span className="text-gold">Cobertura legal</span> y Asesoria Inmediata
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
            Unete a la primera red de afiliacion legal en Venezuela y camina con el respaldo de todo un escritorio juridico a tu disposicion. Respaldo legal 24/7, ahora directo desde nuestra app movil.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-12 rounded-full bg-gold px-6 text-[#081112] hover:bg-gold/90">
              <Link href="/register">
                Afiliate ahora
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-white/15 bg-white/5 px-6 text-white hover:bg-white/10 hover:text-white">
              <Link href="#membresias">Ver planes</Link>
            </Button>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {heroStats.map((stat) => (
              <div key={stat.label} className="rounded-3xl border border-white/10 bg-white/5 px-4 py-4 backdrop-blur-sm">
                <p className="text-2xl font-semibold text-white">{stat.value}</p>
                <p className="mt-1 text-sm leading-5 text-white/60">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-black/20 p-5 backdrop-blur-sm">
              <ShieldCheck className="h-5 w-5 text-gold" />
              <h3 className="mt-4 text-lg font-semibold text-white">Respaldo juridico real</h3>
              <p className="mt-2 text-sm leading-6 text-white/65">
                Soporte en materia penal, civil, mercantil, laboral y de familia con orientacion clara desde el primer contacto.
              </p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-black/20 p-5 backdrop-blur-sm">
              <Scale className="h-5 w-5 text-gold" />
              <h3 className="mt-4 text-lg font-semibold text-white">Asesoria inmediata</h3>
              <p className="mt-2 text-sm leading-6 text-white/65">
                Consultas, emergencias y acompanamiento continuo desde una experiencia mas accesible y preventiva.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-5 self-start sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-black/25 p-6 shadow-2xl shadow-black/25 backdrop-blur-sm animate-fade-in-up">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(208,186,147,0.18),transparent_45%)]" />
            <div className="relative">
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-gold/80">Legal Contigo App</p>
              <h3 className="mt-3 text-2xl font-semibold text-white">Tu respaldo legal en el bolsillo</h3>
              <p className="mt-2 text-sm leading-6 text-white/65">Acceso directo a consultas, seguimiento y acompanamiento segun tu afiliacion.</p>
            </div>
            <div className="relative mx-auto mt-8 aspect-[3/5] w-full max-w-60">
              <Image src="/landing/movil.png" alt="Vista previa de la aplicacion movil de Legal Contigo" fill className="object-contain" sizes="(max-width: 640px) 70vw, 240px" priority />
            </div>
          </div>

          <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-black/25 shadow-2xl shadow-black/25 backdrop-blur-sm animate-fade-in-up">
            <div className="border-b border-white/10 px-5 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-gold/80">Video presentativo</p>
              <h3 className="mt-2 text-xl font-semibold text-white">Cobertura legal y asesoria inmediata</h3>
            </div>
            <div className="aspect-[9/16] min-h-88 bg-black">
              <iframe
                className="h-full w-full"
                src="https://www.youtube.com/embed/DTTxE2MI-u8"
                title="Video presentativo de Legal Contigo"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-black/20">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-center gap-x-8 gap-y-3 px-4 py-5 text-sm font-semibold uppercase tracking-[0.32em] text-white/45 sm:px-6 lg:px-8">
          {legalBranches.map((branch) => (
            <span key={branch}>{branch}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
