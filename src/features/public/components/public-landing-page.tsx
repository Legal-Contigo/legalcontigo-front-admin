import { LandingNavbar } from "./landing-navbar";
import { LandingHero } from "./landing-hero";
import { LandingAbout } from "./landing-about";
import { LandingServices } from "./landing-services";
import { LandingIncluded } from "./landing-included";
import { LandingFaqs } from "./landing-faqs";
import { LandingCta } from "./landing-cta";
import { LandingFooter } from "./landing-footer";

export function PublicLandingPage() {
  return (
    <div className="dark min-h-screen bg-background text-foreground">
      <div className="bg-[radial-gradient(circle_at_top,rgba(208,186,147,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(0,56,57,0.45),transparent_26%)]">
        <LandingNavbar />

        <main>
          <LandingHero />
          <LandingAbout />
          <LandingServices />

          <div className="border-t border-white/10">
            <LandingIncluded />
          </div>

          <LandingFaqs />
          <LandingCta />
        </main>

        <LandingFooter />
      </div>
    </div>
  );
}