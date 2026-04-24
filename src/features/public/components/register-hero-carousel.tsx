"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Award, Scale, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { LawyerReferenceCards } from "./lawyer-reference-cards";

const AUTO_SLIDE_INTERVAL = 6000;
const PAUSE_ON_INTERACT = 10000;

/**
 * Carousel flow: step 0 = CTA, step 1 = Lawyer 0 (Steven), step 2 = Lawyer 1 (Ronald)
 * The outer view toggles between CTA (step 0) and Lawyers section (steps 1-2).
 * The inner lawyer card swaps content without re-rendering the section.
 */
export function RegisterHeroCarousel() {
  const [step, setStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const totalSteps = 3;

  const isCTAVisible = step === 0;
  const isLawyersVisible = step === 1 || step === 2;
  const activeLawyerIndex = step === 2 ? 1 : 0;

  const pauseTemporarily = useCallback(() => {
    setIsPaused(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIsPaused(false);
    }, PAUSE_ON_INTERACT);
  }, []);

  const goToStep = useCallback(
    (targetStep: number) => {
      setStep(targetStep);
      pauseTemporarily();
    },
    [pauseTemporarily],
  );

  /** Called by inner lawyer dots — maps lawyer index to carousel step */
  const handleSelectLawyer = useCallback(
    (lawyerIndex: number) => {
      goToStep(lawyerIndex === 0 ? 1 : 2);
    },
    [goToStep],
  );

  // Auto-advance
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setStep((prev) => (prev + 1) % totalSteps);
    }, AUTO_SLIDE_INTERVAL);

    return () => clearInterval(interval);
  }, [isPaused]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Map steps to dot index: step 0 → dot 0, steps 1&2 → dot 1
  const activeDot = isCTAVisible ? 0 : 1;

  return (
    <div className="relative z-10 mx-auto flex h-full w-full max-w-lg flex-col">
      {/* Slides container */}
      <div className="relative flex-1 overflow-hidden">
        {/* ——— Slide 0: CTA / Value Proposition ——— */}
        <div
          className="absolute inset-0 flex flex-col justify-center"
          style={{
            opacity: isCTAVisible ? 1 : 0,
            transform: isCTAVisible ? "translateY(0)" : "translateY(-12px)",
            pointerEvents: isCTAVisible ? "auto" : "none",
            transition: isCTAVisible
              ? "opacity 600ms ease-in-out 80ms, transform 600ms ease-in-out 80ms"
              : "opacity 500ms ease-in-out, transform 500ms ease-in-out",
          }}
        >
          <div className="mb-5 flex w-fit flex-col items-center gap-3 rounded-2xl border border-gold/10 bg-[#003A3F] p-3 shadow-lg shadow-black/20">
            <Image
              src="/imagotipo.png"
              alt="Legal Contigo"
              width={180}
              height={44}
              className="object-contain"
              priority
            />
            <div className="flex w-full items-center justify-center rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-[11px] font-semibold text-gold backdrop-blur-sm">
              <Award className="mr-2 h-3.5 w-3.5" />
              Oferta de lanzamiento - cupos limitados
            </div>
          </div>

          <h1 className="max-w-[32rem] text-[2.35rem] xl:text-[3.35rem] font-bold leading-[0.98] text-white tracking-tight">
            Obten un contrato
            <br />
            visado <span className="text-gold">GRATIS</span>
          </h1>

          <p className="mt-4 max-w-lg text-sm text-white/75 leading-relaxed">
            Activa tu respaldo legal con un equipo experto. Esta invitacion aplica para las primeras
            <span className="font-semibold text-white"> 200 personas</span> que completen su registro.
          </p>

          <div className="mt-5 grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5 backdrop-blur-sm">
              <p className="text-lg font-bold text-white">24h</p>
              <p className="mt-0.5 text-[11px] leading-tight text-white/65">Tiempo de contacto</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5 backdrop-blur-sm">
              <p className="text-lg font-bold text-white">200</p>
              <p className="mt-0.5 text-[11px] leading-tight text-white/65">Cupos promocionales</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5 backdrop-blur-sm">
              <p className="text-lg font-bold text-white">100%</p>
              <p className="mt-0.5 text-[11px] leading-tight text-white/65">Soporte integral</p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <div className="flex items-start gap-3 text-white/80">
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-gold/25 bg-gold/10">
                <ShieldCheck className="h-4 w-4 text-gold" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Asesoria juridica confiable</p>
                <p className="text-[11px] leading-snug text-white/60">Soporte en materia civil, mercantil y laboral.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-white/80">
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-gold/25 bg-gold/10">
                <Scale className="h-4 w-4 text-gold" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Tramites rapidos y seguros</p>
                <p className="text-[11px] leading-snug text-white/60">Gestion contractual con enfoque empresarial.</p>
              </div>
            </div>
          </div>
        </div>

        {/* ——— Slide 1-2: Lawyer Reference Cards ——— */}
        <div
          className="absolute inset-0 flex flex-col justify-center"
          style={{
            opacity: isLawyersVisible ? 1 : 0,
            transform: isLawyersVisible ? "translateY(0)" : "translateY(12px)",
            pointerEvents: isLawyersVisible ? "auto" : "none",
            transition: isLawyersVisible
              ? "opacity 600ms ease-in-out 80ms, transform 600ms ease-in-out 80ms"
              : "opacity 500ms ease-in-out, transform 500ms ease-in-out",
          }}
        >
          <LawyerReferenceCards
            activeLawyerIndex={activeLawyerIndex}
            onInteraction={pauseTemporarily}
            onSelectLawyer={handleSelectLawyer}
          />
        </div>
      </div>

      {/* Navigation dots — 2 dots: CTA and Lawyers */}
      <div className="relative z-20 flex items-center justify-center gap-3 pb-6 pt-4">
        <button
          onClick={() => goToStep(0)}
          aria-label="Ir a propuesta de valor"
          className="group relative flex h-5 w-5 items-center justify-center"
        >
          <span
            className={`block rounded-full transition-all duration-500 ${
              activeDot === 0
                ? "h-2.5 w-8 bg-gold shadow-md shadow-gold/30"
                : "h-2 w-2 bg-white/30 hover:bg-white/50"
            }`}
          />
        </button>
        <button
          onClick={() => goToStep(1)}
          aria-label="Ir a equipo fundador"
          className="group relative flex h-5 w-5 items-center justify-center"
        >
          <span
            className={`block rounded-full transition-all duration-500 ${
              activeDot === 1
                ? "h-2.5 w-8 bg-gold shadow-md shadow-gold/30"
                : "h-2 w-2 bg-white/30 hover:bg-white/50"
            }`}
          />
        </button>
      </div>

      {/* Copyright */}
      <p className="absolute bottom-0 left-0 text-[10px] text-white/30 tracking-wider">
        &copy; {new Date().getFullYear()} Legal Contigo SC. Todos los derechos reservados.
      </p>
    </div>
  );
}
