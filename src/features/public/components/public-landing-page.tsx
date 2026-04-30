import { LandingNavbar } from "./landing-navbar";
import { LandingHero } from "./landing-hero";
import { LandingAbout } from "./landing-about";
import { LandingServices } from "./landing-services";
import { LandingIncluded } from "./landing-included";
import { LandingFaqs } from "./landing-faqs";
import { LandingCta } from "./landing-cta";
import { LandingFooter } from "./landing-footer";
import { LandingPlans } from "./landing-plans";

export function PublicLandingPage() {
  return (
    <div className="dark min-h-screen bg-background text-foreground">
      <div className="bg-[radial-gradient(circle_at_top,rgba(208,186,147,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(0,56,57,0.45),transparent_26%)]">
        <LandingNavbar />

        <main>
          <LandingHero />
          <LandingAbout />
          <LandingServices />
          <LandingIncluded />

{/* 
          <section id="membresias" className="border-y border-white/10 bg-[#081112]">
            <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
              <div className="mx-auto max-w-3xl text-center">
                <p className="text-sm font-semibold uppercase tracking-[0.28em] text-gold/80">Planes</p>
                <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Tu respaldo juridico siempre</h2>
                <p className="mt-6 text-base leading-8 text-white/70">Elige la opcion que mejor se adapte a ti. Membresias disenadas para convertir la tranquilidad legal en un servicio continuo y accesible.</p>
              </div>

              <LandingPlans />
            </div>
          </section>
          */}

          <LandingFaqs />
          <LandingCta />
        </main>

        <LandingFooter />
      </div>
    </div>
  );
}