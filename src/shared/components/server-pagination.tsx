"use client";

import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

import type { PaginationLink } from "@/shared/lib/api/types";
import {
  getPaginationLinkKey,
  getPaginationTargetPage,
  normalizePaginationLabel,
} from "@/shared/lib/pagination";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/components/ui/button";

interface ServerPaginationProps {
  pageCount: number;
  currentPage: number;
  paginationLinks?: PaginationLink[];
  onPageChange: (page: number) => void;
  buttonSize?: "xs" | "sm";
  containerClassName?: string;
  summaryClassName?: string;
  controlsClassName?: string;
  buttonClassName?: string;
  iconButtonClassName?: string;
}

export function ServerPagination({
  pageCount,
  currentPage,
  paginationLinks,
  onPageChange,
  buttonSize = "sm",
  containerClassName,
  summaryClassName,
  controlsClassName,
  buttonClassName,
  iconButtonClassName,
}: ServerPaginationProps) {
  const hasLaravelPagination = (paginationLinks?.length ?? 0) > 0;
  const resolvedIconButtonClassName = iconButtonClassName ?? (
    buttonSize === "xs" ? "h-7 w-7" : "h-8 w-8"
  );
  const resolvedNumericButtonClassName = buttonSize === "xs"
    ? "min-w-7 px-2"
    : "min-w-8 px-2 sm:px-3";
  const resolvedIconClassName = buttonSize === "xs" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <div className={cn("flex items-center justify-between gap-3", containerClassName)}>
      <p className={cn("text-sm text-muted-foreground", summaryClassName)}>
        Página {currentPage} de {pageCount}
      </p>
      <div className={cn("flex flex-wrap items-center justify-end gap-1", controlsClassName)}>
        {hasLaravelPagination ? (
          paginationLinks?.map((link, index) => {
            const label = normalizePaginationLabel(link.label);
            const targetPage = getPaginationTargetPage(link);
            const isEllipsis = label === "…";

            return (
              <Button
                key={getPaginationLinkKey(link, index)}
                variant={link.active ? "default" : "outline"}
                size={buttonSize}
                className={cn(
                  resolvedNumericButtonClassName,
                  buttonClassName,
                  link.active && "bg-petroleo text-white hover:bg-petroleo/90",
                )}
                onClick={() => {
                  if (targetPage !== null) {
                    onPageChange(targetPage);
                  }
                }}
                disabled={isEllipsis || targetPage === null || link.active}
                aria-current={link.active ? "page" : undefined}
              >
                {label}
              </Button>
            );
          })
        ) : (
          <>
            <Button
              variant="outline"
              size="icon"
              className={resolvedIconButtonClassName}
              onClick={() => onPageChange(1)}
              disabled={currentPage <= 1}
            >
              <ChevronsLeft className={resolvedIconClassName} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className={resolvedIconButtonClassName}
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage <= 1}
            >
              <ChevronLeft className={resolvedIconClassName} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className={resolvedIconButtonClassName}
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage >= pageCount}
            >
              <ChevronRight className={resolvedIconClassName} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className={resolvedIconButtonClassName}
              onClick={() => onPageChange(pageCount)}
              disabled={currentPage >= pageCount}
            >
              <ChevronsRight className={resolvedIconClassName} />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}