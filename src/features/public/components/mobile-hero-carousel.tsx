"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Award, Quote, Star } from "lucide-react";
import Image from "next/image";
import { lawyerReferences } from "./lawyer-reference-cards";

const AUTO_SLIDE_INTERVAL = 5000;
const PAUSE_ON_INTERACT = 12000;

/**
 * Mobile-only carousel for the register page header.
 * 3 slides: CTA → Steven → Ronald → CTA…
 * Lawyer slides stay fully visible to make better use of the fixed mobile height.
 */
export function MobileHeroCarousel() {
  const [step, setStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const totalSteps = 3;

  const pauseTemporarily = useCallback(() => {
    setIsPaused(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setIsPaused(false), PAUSE_ON_INTERACT);
  }, []);

  const goToStep = useCallback(
    (targetStep: number) => {
      setStep(targetStep);
      pauseTemporarily();
    },
    [pauseTemporarily],
  );

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setStep((prev) => (prev + 1) % totalSteps);
    }, AUTO_SLIDE_INTERVAL);
    return () => clearInterval(interval);
  }, [isPaused]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="relative flex h-112 flex-col overflow-hidden sm:h-108">
      <div className="relative flex-1 overflow-hidden">
        {/* ——— Slide 0: CTA ——— */}
        <div
          className="absolute inset-0 flex flex-col justify-center"
          style={{
            opacity: step === 0 ? 1 : 0,
            transform: step === 0 ? "translateY(0)" : "translateY(-10px)",
            pointerEvents: step === 0 ? "auto" : "none",
            transition: step === 0
              ? "opacity 500ms ease-in-out 60ms, transform 500ms ease-in-out 60ms"
              : "opacity 400ms ease-in-out, transform 400ms ease-in-out",
          }}
        >
          <div className="mx-auto mb-4 flex w-fit flex-col items-center gap-3 rounded-2xl border border-gold/10 bg-[#003A3F] p-3.5">
            <Image
              src="/imagotipo.png"
              alt="Legal Contigo"
              width={170}
              height={44}
              className="object-contain"
              priority
            />
            <p className="mx-auto w-fit rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-[11px] font-semibold text-gold">
              <Award className="mr-1.5 inline h-3 w-3 -translate-y-px" />
              Oferta de lanzamiento - cupos limitados
            </p>
          </div>

          <h1 className="text-center text-2xl font-bold leading-tight text-white">
            Contrato visado <span className="text-gold">GRATIS</span>
          </h1>
          <p className="mx-auto mt-2 max-w-xs text-center text-sm text-white/75">
            Registro anticipado para las primeras 200 personas.
          </p>

          <div className="mt-2 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <p className="text-base font-semibold text-white">24h</p>
              <p className="text-[11px] text-white/60">Tiempo de contacto</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <p className="text-base font-semibold text-white">200</p>
              <p className="text-[11px] text-white/60">Cupos promocionales</p>
            </div>
          </div>
        </div>

        {/* ——— Slides 1-2: Lawyer cards ——— */}
        {lawyerReferences.map((lawyer, index) => {
          const slideIndex = index + 1;
          const isActive = step === slideIndex;

          return (
            <div
              key={lawyer.name}
              className="absolute inset-0"
              style={{
                opacity: isActive ? 1 : 0,
                transform: isActive ? "translateY(0)" : "translateY(10px)",
                pointerEvents: isActive ? "auto" : "none",
                transition: isActive
                  ? "opacity 500ms ease-in-out 60ms, transform 500ms ease-in-out 60ms"
                  : "opacity 400ms ease-in-out, transform 400ms ease-in-out",
              }}
            >
              <div className="flex h-full flex-col items-center justify-center text-center">
                {/* Stars */}
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3 w-3 fill-gold text-gold" />
                  ))}
                </div>
                <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.25em] text-gold/70">
                  +5 años · Experiencia
                </p>

                {/* Photo */}
                <div className="relative mt-4">
                  <div className="absolute -inset-3 rounded-full bg-gold/10 blur-md" />
                  <div className="relative h-28 w-28 overflow-hidden rounded-full border-2 border-gold/30 bg-white/10 p-1.5 shadow-lg shadow-black/20">
                    <div className="relative h-full w-full overflow-hidden rounded-full border border-white/20">
                      <Image
                        src={lawyer.imageSrc}
                        alt={lawyer.imageAlt}
                        fill
                        className="object-cover object-top"
                        sizes="112px"
                      />
                    </div>
                  </div>
                </div>

                {/* Name & role */}
                <h3 className="mt-3 text-lg font-semibold text-white">{lawyer.name}</h3>
                <p className="text-[8px] font-semibold uppercase tracking-[0.28em] text-white/45">
                  {lawyer.role}
                </p>

                <p className="mt-3 max-w-xs px-2 text-[11px] leading-5 text-white/65">
                  <Quote className="mr-1 inline h-3 w-3 -translate-y-px text-gold/60" />
                  {lawyer.quote}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation dots */}
      <div className="flex items-center justify-center gap-2 pt-4">
        {Array.from({ length: totalSteps }).map((_, index) => (
          <button
            key={index}
            onClick={() => goToStep(index)}
            aria-label={`Slide ${index + 1}`}
            className="flex h-4 items-center justify-center"
          >
            <span
              className={`block rounded-full transition-all duration-400 ${
                step === index
                  ? "h-2 w-5 bg-gold/80 shadow-sm shadow-gold/25"
                  : "h-1.5 w-1.5 bg-white/25 hover:bg-white/45"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
