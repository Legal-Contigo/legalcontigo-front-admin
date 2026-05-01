"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu } from "lucide-react";
import { useMemo } from "react";
import { Button } from "@/shared/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/shared/components/ui/sheet";
import { useActiveSection } from "@/features/public/hooks/use-active-section";
import { useScrollTo } from "@/features/public/hooks/use-scroll-to";

export const navLinks = [
  { href: "#nosotros", label: "Nosotros" },
  { href: "#servicios", label: "Servicios" },
  { href: "#contenido", label: "Que incluye" },
  // { href: "#membresias", label: "Planes" },
  { href: "#faqs", label: "FAQs" },
] as const;

export function LandingNavbar() {
  const sectionIds = useMemo(
    () => navLinks.map((l) => l.href.replace("#", "")),
    [],
  );
  const activeId = useActiveSection(sectionIds);
  const scrollTo = useScrollTo();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#081112]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 text-white">
          <Image
            src="/imagotipo.png"
            alt="Legal Contigo"
            width={160}
            height={40}
            className="h-10 w-auto rounded-xl object-contain mix-blend-screen sm:h-12"
            priority
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 text-sm text-white/70 lg:flex">
          {navLinks.map((link) => {
            const id = link.href.replace("#", "");
            const isActive = activeId === id;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => scrollTo(e, link.href)}
                className={`relative pb-0.5 transition-colors duration-200 hover:text-white ${
                  isActive ? "text-white" : ""
                }`}
              >
                {link.label}
                <span
                  className={`absolute -bottom-0.5 left-0 h-0.5 rounded-full bg-gold transition-all duration-300 ${
                    isActive ? "w-full" : "w-0"
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="hidden lg:block">
          <Button asChild className="rounded-full bg-gold px-5 text-[#081112] hover:bg-gold/90">
            <Link href="/register">Afiliate</Link>
          </Button>
        </div>

        {/* Mobile Navigation */}
        <div className="flex items-center gap-4 lg:hidden">
          <Button asChild size="sm" className="rounded-full bg-gold px-4 text-[#081112] hover:bg-gold/90">
            <Link href="/register">Afiliate</Link>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full max-w-xs border-white/10 bg-[#081112] p-6 text-white">
              <SheetTitle className="sr-only">Menú de Navegación</SheetTitle>
              <div className="mt-8 flex flex-col gap-6 text-lg font-medium">
                {navLinks.map((link) => (
                  <SheetTrigger asChild key={link.href}>
                    <a
                      href={link.href}
                      onClick={(e) => scrollTo(e, link.href)}
                      className="transition hover:text-gold"
                    >
                      {link.label}
                    </a>
                  </SheetTrigger>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
