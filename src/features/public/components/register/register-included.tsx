"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { includedFeaturesDetailed } from "@/features/public/lib/landing-content";

export function RegisterIncluded() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  function toggle(idx: number) {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  }

  return (
    <section className="border-y border-white/10 bg-black/15">
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-gold/80">
            Beneficios
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            ¿Que incluye?
          </h2>
        </div>

        <div className="mt-10 space-y-3">
          {includedFeaturesDetailed.map((feature, idx) => {
            const Icon = feature.icon;
            const isOpen = openIndex === idx;

            return (
              <button
                key={feature.title}
                onClick={() => toggle(idx)}
                className="group w-full rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-left transition-all duration-300 hover:border-gold/25 hover:bg-white/[0.06]"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold/20 bg-gold/10 text-gold">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-semibold text-white">{feature.title}</h3>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-white/40 transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-gold" : ""
                    }`}
                  />
                </div>
                <div
                  className={`overflow-hidden transition-all duration-300 ${
                    isOpen ? "mt-3 max-h-32 opacity-100" : "max-h-0 opacity-0"
                  }`}
                >
                  <p className="pl-14 text-sm leading-6 text-white/60">
                    {feature.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
