import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";

interface PortalHeroMetric {
  label: string;
  value: string;
  icon?: ReactNode;
  helper?: string;
}

interface PortalHeroBannerProps {
  eyebrow?: string;
  title: string;
  description: string;
  metrics?: PortalHeroMetric[];
  backHref?: string;
  backLabel?: string;
  action?: ReactNode;
  badge?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function PortalHeroBanner({
  eyebrow,
  title,
  description,
  metrics = [],
  backHref,
  backLabel,
  action,
  badge,
  children,
  className,
}: PortalHeroBannerProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-[28px] border border-border/60 bg-linear-to-br from-petroleo via-petroleo/90 to-[#2f6170] px-6 py-6 text-white shadow-lg sm:px-8 sm:py-8",
        className,
      )}
    >
      <div className="absolute inset-0">
        <div className="absolute -right-14 -top-14 h-48 w-48 rounded-full bg-gold/15" />
        <div className="absolute left-1/3 top-10 h-20 w-20 rounded-full bg-white/10" />
        <div className="absolute -bottom-10 left-10 h-32 w-32 rounded-full bg-gold/10" />
      </div>

      <div className="relative space-y-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-4">
            {backHref && backLabel ? (
              <Button
                asChild
                variant="secondary"
                size="sm"
                className="w-fit border border-white/15 bg-white/10 text-white hover:bg-white/15 hover:text-white"
              >
                <Link href={backHref}>
                  <ArrowLeft className="mr-1.5 h-4 w-4" />
                  {backLabel}
                </Link>
              </Button>
            ) : null}

            <div className="space-y-3">
              {eyebrow ? (
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-white/70">
                  {eyebrow}
                </p>
              ) : null}

              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                    {title}
                  </h1>
                  {badge}
                </div>
                <p className="max-w-3xl text-sm leading-6 text-white/78 sm:text-base">
                  {description}
                </p>
              </div>
            </div>
          </div>

          {action ? <div className="shrink-0">{action}</div> : null}
        </div>

        {metrics.length ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric) => (
              <div
                key={`${metric.label}-${metric.value}`}
                className="rounded-2xl border border-white/12 bg-white/10 px-4 py-3 backdrop-blur-sm"
              >
                <div className="flex items-center gap-2 text-white/78">
                  {metric.icon ? <span className="text-gold">{metric.icon}</span> : null}
                  <span className="text-xs uppercase tracking-[0.22em]">{metric.label}</span>
                </div>
                <p className="mt-2 text-2xl font-semibold text-white">{metric.value}</p>
                {metric.helper ? (
                  <p className="mt-1 text-xs text-white/68">{metric.helper}</p>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}

        {children}
      </div>
    </section>
  );
}