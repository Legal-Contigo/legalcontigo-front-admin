import Image from "next/image";
import { Star, Quote } from "lucide-react";
import { lawyerReferences } from "../lawyer-reference-cards";

export function RegisterFounders() {
  return (
    <section className="border-y border-white/10 bg-black/15">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-gold/80">
            Nuestro equipo
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Abogados con trayectoria real
          </h2>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {lawyerReferences.map((reference) => (
            <article
              key={reference.name}
              className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-xl shadow-black/20"
            >
              <div className="flex items-center gap-4">
                {/* Photo */}
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-gold/25 bg-white/10">
                  <Image
                    src={reference.imageSrc}
                    alt={reference.imageAlt}
                    fill
                    className="object-cover object-top"
                    sizes="80px"
                  />
                </div>
                <div>
                  {/* Stars */}
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-gold text-gold" />
                    ))}
                    <span className="ml-2 text-[10px] font-semibold uppercase tracking-wider text-gold/70">
                      +5 años · Experiencia
                    </span>
                  </div>
                  <h3 className="mt-1 text-lg font-semibold text-white">{reference.name}</h3>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/50">
                    {reference.role}
                  </p>
                </div>
              </div>

              {/* Quote */}
              <div className="mt-5">
                <Quote className="mb-1 h-4 w-4 text-gold/50" />
                <p className="text-sm leading-7 text-white/65">{reference.quote}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
