import { RegisterNavbar } from "@/features/public/components/register/register-navbar";
import { RegisterHero } from "@/features/public/components/register/register-hero";
import { RegisterVideo } from "@/features/public/components/register/register-video";
import { RegisterPillars } from "@/features/public/components/register/register-pillars";
import { RegisterTarget } from "@/features/public/components/register/register-target";
import { RegisterIncluded } from "@/features/public/components/register/register-included";
import { RegisterScenarios } from "@/features/public/components/register/register-scenarios";
import { RegisterFounders } from "@/features/public/components/register/register-founders";
import { RegisterFormSection } from "@/features/public/components/register/register-form-section";
import { LandingFooter } from "@/features/public/components";

export default function RegisterPage() {
  return (
    <div className="dark min-h-screen bg-background text-foreground">
      <div className="bg-[radial-gradient(circle_at_top,rgba(208,186,147,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(0,56,57,0.45),transparent_26%)]">
        <RegisterNavbar />

        <main>
          <RegisterHero />
          <RegisterVideo />
          <RegisterPillars />
          <RegisterTarget />
          <RegisterIncluded />
          <RegisterScenarios />
          <RegisterFounders />
          <RegisterFormSection />
        </main>

        <LandingFooter />
      </div>
    </div>
  );
}
