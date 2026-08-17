// ─── Common / Core API Types ───────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  current_page: number;
  data: T[];
  first_page_url: string | null;
  from: number | null;
  last_page: number;
  last_page_url: string | null;
  links: PaginationLink[];
  next_page_url: string | null;
  path: string | null;
  per_page: number;
  prev_page_url: string | null;
  to: number | null;
  total: number;
}

export interface PaginationLink {
  url: string | null;
  label: string;
  page?: number | null;
  active: boolean;
}

export interface MutationResponse {
  data: string;
  message: string | null;
}

export interface PaginationParams {
  page?: number;
  per_page?: number;
  search?: string;
}
