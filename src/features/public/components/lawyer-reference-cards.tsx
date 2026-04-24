import { Quote, Star } from "lucide-react";
import Image from "next/image";

export interface LawyerReference {
  name: string;
  role: string;
  quote: string;
  imageSrc: string;
  imageAlt: string;
}

export const lawyerReferences: LawyerReference[] = [
  {
    name: "Steven Rodriguez",
    role: "Abogado y fundador de LegalContigo",
    quote:
      "Especialista en el ejercicio de la función fiscal y egresado de la Universidad Central de Venezuela, combina una sólida trayectoria en investigación penal con una orientación innata hacia el crecimiento y los equipos de alto rendimiento. Su conocimiento estratégico del sistema de justicia es el complemento perfecto en nuestra visión; porque entendemos que la práctica legal no solo debe ser innovadora y tecnológica, sino profundamente efectiva y segura ante las instituciones.",
    imageSrc: "/foto-steven.png",
    imageAlt: "Fotografia de Steven Rodriguez",
  },
  {
    name: "Ronald Hernández",
    role: "Abogado y fundador de LegalContigo",
    quote:
      "Egresado de la Universidad Central de Venezuela, su trayectoria se define por una intersección única: la precisión del Derecho y la eficiencia de la tecnología. Como Técnico Medio en Informática, creando soluciones potenciadas por herramientas digitales que optimizan y redefinen el ejercicio Juridico.",
    imageSrc: "/foto-ronald.png",
    imageAlt: "Fotografia de Ronald Hernández",
  },
];

interface LawyerReferenceCardInnerProps {
  reference: LawyerReference;
  isActive: boolean;
}

function LawyerCardInner({ reference, isActive }: LawyerReferenceCardInnerProps) {
  return (
    <div
      className="absolute inset-0 flex flex-col items-center text-center transition-all duration-500 ease-in-out"
      style={{
        opacity: isActive ? 1 : 0,
        transform: isActive ? "translateX(0) scale(1)" : "translateX(30px) scale(0.97)",
        pointerEvents: isActive ? "auto" : "none",
      }}
    >
      {/* Stars */}
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className="h-3.5 w-3.5 fill-gold text-gold" />
        ))}
      </div>

      {/* Experience badge */}
      <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.25em] text-gold/80">
        +5 años · Experiencia
      </p>

      {/* Photo — enlarged */}
      <div className="relative mt-3 shrink-0">
        <div className="absolute -inset-3 rounded-full bg-gold/12 blur-lg" />
        <div className="relative h-32 w-32 overflow-hidden rounded-full border-2 border-gold/30 bg-white/10 p-1.5 shadow-xl shadow-black/30 xl:h-36 xl:w-36">
          <div className="relative h-full w-full overflow-hidden rounded-full border border-white/20">
            <Image
              src={reference.imageSrc}
              alt={reference.imageAlt}
              fill
              className="object-cover object-top"
              sizes="144px"
            />
          </div>
        </div>
      </div>

      {/* Name & role */}
      <h4 className="mt-3 text-lg font-semibold text-white">{reference.name}</h4>
      <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-white/50">
        {reference.role}
      </p>

      {/* Quote */}
      <p className="mt-3 max-w-md text-[12px] leading-relaxed text-white/70 xl:text-[13px]">
        <Quote className="mr-1 inline h-3 w-3 -translate-y-px text-gold/70" />
        {reference.quote}
      </p>
    </div>
  );
}

interface LawyerReferenceCardsProps {
  activeLawyerIndex: number;
  onInteraction?: () => void;
  onSelectLawyer?: (index: number) => void;
}

export function LawyerReferenceCards({
  activeLawyerIndex,
  onInteraction,
  onSelectLawyer,
}: LawyerReferenceCardsProps) {
  return (
    <section
      className="rounded-[30px] border border-white/10 bg-white/5 p-5 shadow-2xl shadow-black/20 backdrop-blur-xl cursor-pointer"
      onMouseEnter={onInteraction}
    >
      {/* Section header (stays static) */}
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.36em] text-gold/80">
          Referencias del equipo
        </p>
        <h3 className="mt-1 text-lg font-semibold text-white">Abogados con trayectoria real</h3>
        <p className="mt-1 text-[13px] leading-relaxed text-white/60">
          Perfiles que respaldan tu registro con presencia humana, profesional y confiable.
        </p>
      </div>

      {/* Inner card area — more height now without logo above */}
      <div className="relative mt-4 min-h-[380px] xl:min-h-[420px]">
        {lawyerReferences.map((ref, index) => (
          <LawyerCardInner
            key={ref.name}
            reference={ref}
            isActive={activeLawyerIndex === index}
          />
        ))}
      </div>

      {/* Lawyer dots indicator — now clickable */}
      <div className="mt-3 flex items-center justify-center gap-2.5">
        {lawyerReferences.map((ref, index) => (
          <button
            key={ref.name}
            onClick={() => onSelectLawyer?.(index)}
            aria-label={`Ver perfil de ${ref.name}`}
            className="flex h-4 items-center justify-center"
          >
            <span
              className={`block rounded-full transition-all duration-400 ${
                activeLawyerIndex === index
                  ? "h-2 w-6 bg-gold/80"
                  : "h-2 w-2 bg-white/25 hover:bg-white/45"
              }`}
            />
          </button>
        ))}
      </div>
    </section>
  );
}