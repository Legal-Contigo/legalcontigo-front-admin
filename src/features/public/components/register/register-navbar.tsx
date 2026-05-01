"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { useScrollTo } from "@/features/public/hooks/use-scroll-to";

export function RegisterNavbar() {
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

        <div className="flex items-center gap-3">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="hidden text-white/70 hover:bg-white/10 hover:text-white sm:inline-flex"
          >
            <Link href="/">
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
              Volver al inicio
            </Link>
          </Button>

          <Button asChild size="sm" className="rounded-full bg-gold px-5 text-[#081112] hover:bg-gold/90">
            <a href="#formulario" onClick={(e) => scrollTo(e, "#formulario")}>
              Registrarme
            </a>
          </Button>
        </div>
      </div>
    </header>
  );
}
