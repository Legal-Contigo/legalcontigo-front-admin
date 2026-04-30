import Image from "next/image";
import { aboutCopy } from "@/features/public/lib/landing-content";
import { lawyerReferences } from "./lawyer-reference-cards";

export function LandingAbout() {
  return (
    <section id="nosotros" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-gold/80">Nosotros</p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Humanizamos el acceso a la justicia con acompanamiento continuo</h2>
          <div className="mt-6 space-y-4 text-base leading-8 text-white/70">
            {aboutCopy.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {lawyerReferences.map((reference) => (
            <article key={reference.name} className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-xl shadow-black/20">
              <div className="relative h-24 w-24 overflow-hidden rounded-full border border-gold/25 bg-white/10">
                <Image src={reference.imageSrc} alt={reference.imageAlt} fill className="object-cover object-top" sizes="96px" />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-white">{reference.name}</h3>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.24em] text-gold/80">{reference.role}</p>
              <p className="mt-4 text-sm leading-7 text-white/65">{reference.quote}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
