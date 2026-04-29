"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Award, ChevronDown, ChevronUp, Quote, Star } from "lucide-react";
import Image from "next/image";
import { lawyerReferences } from "./lawyer-reference-cards";

const AUTO_SLIDE_INTERVAL = 5000;
const PAUSE_ON_INTERACT = 12000;

/**
 * Mobile-only carousel for the register page header.
 * 3 slides: CTA → Steven (compact) → Ronald (compact) → CTA…
 * Each lawyer card shows photo, name, stars, and a "Ver más" toggle for the quote.
 */
export function MobileHeroCarousel() {
  const [step, setStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [expandedQuote, setExpandedQuote] = useState<number | null>(null);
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
      setExpandedQuote(null);
      pauseTemporarily();
    },
    [pauseTemporarily],
  );

  const toggleQuote = useCallback(
    (lawyerIndex: number) => {
      setExpandedQuote((prev) => (prev === lawyerIndex ? null : lawyerIndex));
      pauseTemporarily();
    },
    [pauseTemporarily],
  );

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setStep((prev) => (prev + 1) % totalSteps);
      setExpandedQuote(null);
    }, AUTO_SLIDE_INTERVAL);
    return () => clearInterval(interval);
  }, [isPaused]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="relative flex min-h-[28rem] flex-col sm:min-h-[27rem]">
      {/* ——— Slide 0: CTA ——— */}
      <div
        style={{
          opacity: step === 0 ? 1 : 0,
          maxHeight: step === 0 ? "400px" : "0px",
          overflow: "hidden",
          transition: step === 0
            ? "opacity 500ms ease-in-out 60ms, max-height 500ms ease-in-out"
            : "opacity 400ms ease-in-out, max-height 400ms ease-in-out",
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

      {/* ——— Slides 1-2: Lawyer cards (compact) ——— */}
      {lawyerReferences.map((lawyer, index) => {
        const slideIndex = index + 1;
        const isActive = step === slideIndex;
        const isExpanded = expandedQuote === index;

        return (
          <div
            key={lawyer.name}
            style={{
              opacity: isActive ? 1 : 0,
              maxHeight: isActive ? "500px" : "0px",
              overflow: "hidden",
              transition: isActive
                ? "opacity 500ms ease-in-out 60ms, max-height 500ms ease-in-out"
                : "opacity 400ms ease-in-out, max-height 400ms ease-in-out",
            }}
          >
            <div className="flex flex-col items-center text-center">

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
              <div className="relative mt-2.5">
                <div className="absolute -inset-2 rounded-full bg-gold/10 blur-md" />
                <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-gold/30 bg-white/10 p-1 shadow-lg shadow-black/20">
                  <div className="relative h-full w-full overflow-hidden rounded-full border border-white/20">
                    <Image
                      src={lawyer.imageSrc}
                      alt={lawyer.imageAlt}
                      fill
                      className="object-cover object-top"
                      sizes="80px"
                    />
                  </div>
                </div>
              </div>

              {/* Name & role */}
              <h3 className="mt-2 text-base font-semibold text-white">{lawyer.name}</h3>
              <p className="text-[8px] font-semibold uppercase tracking-[0.3em] text-white/45">
                {lawyer.role}
              </p>

              {/* Expandable quote */}
              <button
                onClick={() => toggleQuote(index)}
                className="mt-2.5 flex items-center gap-1 rounded-full border border-gold/20 bg-gold/8 px-3 py-1 text-[11px] font-medium text-gold transition-colors hover:bg-gold/15"
              >
                {isExpanded ? "Ocultar" : "Ver descripción"}
                {isExpanded ? (
                  <ChevronUp className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
              </button>

              <div
                className="overflow-hidden transition-all duration-400 ease-in-out"
                style={{
                  maxHeight: isExpanded ? "200px" : "0px",
                  opacity: isExpanded ? 1 : 0,
                  marginTop: isExpanded ? "8px" : "0px",
                }}
              >
                <p className="max-w-xs text-[11px] leading-relaxed text-white/65">
                  <Quote className="mr-0.5 inline h-2.5 w-2.5 -translate-y-px text-gold/60" />
                  {lawyer.quote}
                </p>
              </div>
            </div>
          </div>
        );
      })}

      {/* Navigation dots */}
      <div className="mt-auto flex items-center justify-center gap-2 pt-4">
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
