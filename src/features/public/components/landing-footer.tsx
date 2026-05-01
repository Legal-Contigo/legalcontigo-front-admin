import Image from "next/image";
import { Mail, MapPin, Phone } from "lucide-react";
import { footerDetails } from "@/features/public/lib/landing-content";

export function LandingFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#071112]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 text-sm text-white/65 sm:px-6 lg:grid-cols-[1.2fr_1fr_1fr] lg:px-8">
        <div>
          <Image src="/imagotipo.png" alt="Legal Contigo" width={170} height={42} className="h-auto w-36 object-contain" />
          <p className="mt-4 max-w-sm leading-7">Cobertura legal continua, asesoria inmediata y acompanamiento preventivo para personas, emprendedores y empresas.</p>
        </div>

        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-gold/80">Contacto</p>
          <div className="space-y-3">
            <a href={`mailto:${footerDetails.email}`} className="flex items-center gap-3 transition hover:text-white">
              <Mail className="h-4 w-4 text-gold" />
              <span>{footerDetails.email}</span>
            </a>
            <p className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-gold" />
              <span>{footerDetails.phone}</span>
            </p>
            <p className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-gold" />
              <span>{footerDetails.location}</span>
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-gold/80">Legal</p>
          <div className="space-y-3">
            <p>{footerDetails.legalName}</p>
            <p>RIF: {footerDetails.rif}</p>
            <p>&copy; {new Date().getFullYear()} Legal Contigo. Todos los derechos reservados.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
