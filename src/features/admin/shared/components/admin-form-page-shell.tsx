import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";

interface AdminFormPageShellProps {
  title: string;
  description: string;
  backHref: string;
  backLabel: string;
  icon: LucideIcon;
  children: React.ReactNode;
  aside?: React.ReactNode;
  layoutClassName?: string;
}

export function AdminFormPageShell({
  title,
  description,
  backHref,
  backLabel,
  icon: Icon,
  children,
  aside,
  layoutClassName,
}: AdminFormPageShellProps) {
  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="space-y-3">
        <Button asChild variant="ghost" className="w-fit px-0 text-muted-foreground hover:text-foreground">
          <Link href={backHref}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {backLabel}
          </Link>
        </Button>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-petroleo/10 text-petroleo">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-petroleo sm:text-3xl">
              {title}
            </h1>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
      </div>

      <div className={cn("grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start", !aside && "xl:grid-cols-1", layoutClassName)}>
        <div className="min-w-0">{children}</div>
        {aside ? <div className="min-w-0 xl:sticky xl:top-6">{aside}</div> : null}
      </div>
    </div>
  );
}