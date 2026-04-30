"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Circle } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { plansByCycle, type PlanCycle } from "@/features/public/lib/landing-content";

export function LandingPlans() {
  const [cycle, setCycle] = useState<PlanCycle>("semestral");

  return (
    <div className="mt-10">
      <div className="flex flex-col items-center gap-4">
        <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1 backdrop-blur">
          <button
            type="button"
            onClick={() => setCycle("trimestral")}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              cycle === "trimestral"
                ? "bg-white text-[#081112]"
                : "text-white/70 hover:text-white"
            }`}
          >
            3 meses
          </button>
          <button
            type="button"
            onClick={() => setCycle("semestral")}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              cycle === "semestral"
                ? "bg-gold text-[#081112]"
                : "text-white/70 hover:text-white"
            }`}
          >
            6 meses
          </button>
        </div>

        <p className="rounded-full border border-gold/20 bg-gold/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-gold/85">
          {cycle === "semestral" ? "Ahorro maximo" : "Cobertura flexible"}
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {plansByCycle[cycle].map((plan) => (
          <article
            key={`${cycle}-${plan.name}`}
            className={`relative flex h-full flex-col rounded-[2rem] border p-6 shadow-2xl shadow-black/20 transition-transform duration-300 hover:-translate-y-1 ${
              plan.featured
                ? "border-gold/35 bg-linear-to-b from-gold/15 via-[#102224] to-[#0b1617]"
                : "border-white/10 bg-white/5"
            }`}
          >
            {plan.featured ? (
              <div className="absolute left-6 top-0 -translate-y-1/2 rounded-full border border-gold/30 bg-gold px-3 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-[#081112]">
                El mas recomendado
              </div>
            ) : null}

            <div className="flex-1">
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-white/45">{plan.badge}</p>
              <h3 className="mt-4 text-2xl font-semibold text-white">{plan.name}</h3>
              <p className="mt-2 text-sm leading-6 text-white/70">{plan.tagline}</p>

              <div className="mt-6 rounded-2xl border border-white/10 bg-black/20 p-4">
                <p className="text-4xl font-semibold tracking-tight text-white">{plan.totalPrice}</p>
                <p className="mt-2 text-sm text-white/60">{plan.monthlyEquivalent}</p>
              </div>

              <ul className="mt-6 space-y-3">
                {plan.benefits.map((benefit: { label: string; included?: boolean }) => {
                  const isIncluded = benefit.included !== false;

                  return (
                    <li
                      key={benefit.label}
                      className={`flex items-start gap-3 text-sm ${
                        isIncluded ? "text-white/80" : "text-white/35"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          isIncluded
                            ? "border-gold/30 bg-gold/10 text-gold"
                            : "border-white/10 bg-white/5 text-white/35"
                        }`}
                      >
                        {isIncluded ? <Check className="h-3.5 w-3.5" /> : <Circle className="h-2.5 w-2.5 fill-current" />}
                      </span>
                      <span>{benefit.label}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <Button asChild className="mt-8 h-11 rounded-full bg-gold text-[#081112] hover:bg-gold/90">
              <Link href="/register">
                Afiliate ahora
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </article>
        ))}
      </div>
    </div>
  );
}