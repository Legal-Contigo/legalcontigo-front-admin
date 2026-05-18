import type { PaginationLink } from "@/shared/lib/api/types";

function decodePaginationLabel(label: string) {
  return label
    .replace(/&laquo;/gi, "«")
    .replace(/&raquo;/gi, "»")
    .replace(/&hellip;/gi, "…")
    .replace(/&amp;/gi, "&")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizePaginationLabel(label: string) {
  const decodedLabel = decodePaginationLabel(label);

  if (/previous/i.test(decodedLabel)) {
    return "Anterior";
  }

  if (/next/i.test(decodedLabel)) {
    return "Siguiente";
  }

  return decodedLabel === "..." ? "…" : decodedLabel;
}

export function getPaginationLinkKey(link: PaginationLink, index: number) {
  const label = normalizePaginationLabel(link.label);
  const targetPage = getPaginationTargetPage(link);

  return `${index}-${label}-${targetPage ?? "null"}`;
}

export function getPaginationTargetPage(link: PaginationLink) {
  if (typeof link.page === "number" && Number.isFinite(link.page)) {
    return link.page;
  }

  if (!link.url) {
    return null;
  }

  try {
    const url = new URL(link.url);
    const page = url.searchParams.get("page");

    if (!page) {
      return null;
    }

    const parsedPage = Number.parseInt(page, 10);
    return Number.isFinite(parsedPage) ? parsedPage : null;
  } catch {
    return null;
  }
}