"use client";

import * as React from "react";
import {
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  User,
  X,
  LayoutGrid,
  LayoutList,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import type { PaginationLink } from "@/shared/lib/api/types";
import {
  getPaginationLinkKey,
  getPaginationTargetPage,
  normalizePaginationLabel,
} from "@/shared/lib/pagination";
import { cn } from "@/shared/lib/utils";
import type { ApiClient } from "@/shared/lib/api/types";
import {
  getFullName,
  groupByAlphabet,
  getAlphabetLetters,
  sortClients,
  getSortModeLabel,
  type ClientSortMode,
} from "./client-directory-helpers";
import { FlatListView, GroupedListView, GridView } from "./client-directory-list";
import { DirectorySkeleton, ClientDetailPanel } from "./client-detail-panel";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ClientDirectoryProps {
  clients: ApiClient[];
  isLoading?: boolean;
  pageCount: number;
  currentPage: number;
  paginationLinks?: PaginationLink[];
  onPageChange: (page: number) => void;
  onCreateClick: () => void;
  total?: number;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
}

type ViewMode = "list" | "grid";

// ─── Main Component ───────────────────────────────────────────────────────────

export function ClientDirectory({
  clients,
  isLoading = false,
  pageCount,
  currentPage,
  paginationLinks,
  onPageChange,
  onCreateClick,
  total,
  searchValue,
  onSearchChange,
}: ClientDirectoryProps) {
  const [internalSearchQuery, setInternalSearchQuery] = React.useState("");
  const [selectedClient, setSelectedClient] = React.useState<ApiClient | null>(null);
  const [viewMode, setViewMode] = React.useState<ViewMode>("list");
  const [sortMode, setSortMode] = React.useState<ClientSortMode>("id");
  const sectionRefs = React.useRef<Map<string, HTMLDivElement>>(new Map());
  const hasLaravelPagination = (paginationLinks?.length ?? 0) > 0;

  const resolvedSearchValue = searchValue ?? internalSearchQuery;

  function handleSearchChange(nextValue: string) {
    if (onSearchChange) {
      onSearchChange(nextValue);
      return;
    }

    setInternalSearchQuery(nextValue);
  }

  const filteredClients = React.useMemo(() => {
    if (onSearchChange) return clients;
    if (!resolvedSearchValue.trim()) return clients;
    const q = resolvedSearchValue.toLowerCase();
    return clients.filter((c) => {
      const full = getFullName(c).toLowerCase();
      const email = c.email?.toLowerCase() ?? "";
      const ident = c.identification?.toLowerCase() ?? "";
      return full.includes(q) || email.includes(q) || ident.includes(q);
    });
  }, [clients, onSearchChange, resolvedSearchValue]);

  const orderedClients = React.useMemo(
    () => sortClients(filteredClients, sortMode),
    [filteredClients, sortMode],
  );

  const groups = React.useMemo(
    () => (sortMode === "id" ? null : groupByAlphabet(orderedClients, sortMode)),
    [orderedClients, sortMode],
  );
  const alphabetLetters = React.useMemo(
    () => (groups ? getAlphabetLetters(groups) : []),
    [groups],
  );
  const scrollToLetter = (letter: string) => {
    sectionRefs.current.get(letter)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex flex-col h-full">
        {/* Search header */}
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm pb-2">
          <div className="relative flex flex-wrap items-center gap-2 mx-auto max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground pointer-events-none" />
              <Input placeholder="Buscar clientes..." value={resolvedSearchValue} onChange={(e) => handleSearchChange(e.target.value)} className="pl-10 pr-10 h-11 rounded-full border-border/60 bg-muted/40 focus:bg-background shadow-sm text-sm" />
              {resolvedSearchValue && (
                <button onClick={() => handleSearchChange("")} className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <SortModeToggle sortMode={sortMode} setSortMode={setSortMode} />
            <ViewModeToggle viewMode={viewMode} setViewMode={setViewMode} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 mt-2 px-1">
            <p className="text-xs text-muted-foreground">
              {filteredClients.length} contacto{filteredClients.length !== 1 ? "s" : ""}
              {total != null && filteredClients.length !== total && <span> de {total} total</span>}
            </p>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span>Orden: {getSortModeLabel(sortMode)}</span>
              {resolvedSearchValue && <p>Filtrando por &quot;{resolvedSearchValue}&quot;</p>}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-1 min-h-0 mt-1">
          {/* Alphabet sidebar */}
          {sortMode !== "id" && (
            <div className="hidden md:flex flex-col items-center w-7 shrink-0 py-1 mr-1 select-none">
              {alphabetLetters.map(({ letter, active }) => (
                <button key={letter} onClick={() => active && scrollToLetter(letter)} disabled={!active}
                  className={"text-[10px] font-bold leading-none py-0.75 w-full text-center rounded-sm transition-colors " +
                    (active ? "text-petroleo hover:bg-petroleo/10 cursor-pointer" : "text-muted-foreground/30 cursor-default")}
                >{letter}</button>
              ))}
            </div>
          )}

          {/* Main list / grid + detail panel */}
          <div className="flex flex-1 min-w-0 overflow-hidden rounded-xl border border-border/50 bg-background shadow-sm">
            <div className="flex-1 min-w-0 overflow-y-auto">
              {isLoading ? <DirectorySkeleton /> : filteredClients.length === 0 ? (
                <EmptyState searchQuery={resolvedSearchValue} />
              ) : viewMode === "list" ? (
                sortMode === "id" ? (
                  <FlatListView
                    clients={orderedClients}
                    selectedClient={selectedClient}
                    setSelectedClient={setSelectedClient}
                  />
                ) : (
                  <GroupedListView
                    groups={groups ?? new Map()}
                    selectedClient={selectedClient}
                    setSelectedClient={setSelectedClient}
                    sectionRefs={sectionRefs}
                  />
                )
              ) : (
                <GridView clients={orderedClients} selectedClient={selectedClient} setSelectedClient={setSelectedClient} />
              )}
            </div>
            {selectedClient && <ClientDetailPanel client={selectedClient} onClose={() => setSelectedClient(null)} />}
          </div>
        </div>

        {/* Pagination */}
        {pageCount > 1 && (
          <div className="flex items-center justify-between pt-3 pr-16 sm:pr-20">
            <p className="text-xs text-muted-foreground tabular-nums">Página {currentPage} de {pageCount}</p>
            <div className="flex flex-wrap items-center justify-end gap-1">
              {hasLaravelPagination ? (
                paginationLinks?.map((link, index) => {
                  const label = normalizePaginationLabel(link.label);
                  const targetPage = getPaginationTargetPage(link);
                  const isEllipsis = label === "…";

                  return (
                    <Button
                      key={getPaginationLinkKey(link, index)}
                      variant={link.active ? "default" : "outline"}
                      size="xs"
                      className={cn(
                        "min-w-7 px-2",
                        link.active && "bg-petroleo text-white hover:bg-petroleo/90",
                      )}
                      onClick={() => {
                        if (targetPage) {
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
                  <Button variant="outline" size="icon" className="h-7 w-7" disabled={currentPage <= 1} onClick={() => onPageChange(1)}><ChevronsLeft className="h-3.5 w-3.5" /></Button>
                  <Button variant="outline" size="icon" className="h-7 w-7" disabled={currentPage <= 1} onClick={() => onPageChange(currentPage - 1)}><ChevronLeft className="h-3.5 w-3.5" /></Button>
                  <Button variant="outline" size="icon" className="h-7 w-7" disabled={currentPage >= pageCount} onClick={() => onPageChange(currentPage + 1)}><ChevronRight className="h-3.5 w-3.5" /></Button>
                  <Button variant="outline" size="icon" className="h-7 w-7" disabled={currentPage >= pageCount} onClick={() => onPageChange(pageCount)}><ChevronsRight className="h-3.5 w-3.5" /></Button>
                </>
              )}
            </div>
          </div>
        )}

        {/* FAB */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button onClick={onCreateClick} className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-30 h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-petroleo text-white shadow-xl flex items-center justify-center hover:bg-petroleo/90 hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200">
              <Plus className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="left">Nuevo Cliente</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function SortModeToggle({ sortMode, setSortMode }: { sortMode: ClientSortMode; setSortMode: (v: ClientSortMode) => void }) {
  return (
    <div className="flex items-center rounded-lg border border-border/60 bg-background p-0.5 shadow-sm">
      <button onClick={() => setSortMode("id")} className={sortMode === "id" ? "px-2.5 py-1.5 text-xs rounded-md transition-all bg-petroleo text-white shadow-sm" : "px-2.5 py-1.5 text-xs rounded-md transition-all text-muted-foreground hover:text-foreground"}>ID</button>
      <button onClick={() => setSortMode("first-name")} className={sortMode === "first-name" ? "px-2.5 py-1.5 text-xs rounded-md transition-all bg-petroleo text-white shadow-sm" : "px-2.5 py-1.5 text-xs rounded-md transition-all text-muted-foreground hover:text-foreground"}>Nombre</button>
      <button onClick={() => setSortMode("last-name")} className={sortMode === "last-name" ? "px-2.5 py-1.5 text-xs rounded-md transition-all bg-petroleo text-white shadow-sm" : "px-2.5 py-1.5 text-xs rounded-md transition-all text-muted-foreground hover:text-foreground"}>Apellido</button>
    </div>
  );
}

function ViewModeToggle({ viewMode, setViewMode }: { viewMode: ViewMode; setViewMode: (v: ViewMode) => void }) {
  return (
    <div className="flex items-center rounded-lg border border-border/60 bg-background p-0.5 shadow-sm">
      <Tooltip><TooltipTrigger asChild>
        <button onClick={() => setViewMode("list")} className={cn("p-1.5 rounded-md transition-all", viewMode === "list" ? "bg-petroleo text-white shadow-sm" : "text-muted-foreground hover:text-foreground")}><LayoutList className="h-4 w-4" /></button>
      </TooltipTrigger><TooltipContent>Lista</TooltipContent></Tooltip>
      <Tooltip><TooltipTrigger asChild>
        <button onClick={() => setViewMode("grid")} className={cn("p-1.5 rounded-md transition-all", viewMode === "grid" ? "bg-petroleo text-white shadow-sm" : "text-muted-foreground hover:text-foreground")}><LayoutGrid className="h-4 w-4" /></button>
      </TooltipTrigger><TooltipContent>Tarjetas</TooltipContent></Tooltip>
    </div>
  );
}

function EmptyState({ searchQuery }: { searchQuery: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mb-4">
        <User className="h-7 w-7 text-muted-foreground" />
      </div>
      <p className="text-sm font-semibold text-foreground">{searchQuery ? "Sin resultados" : "Sin clientes"}</p>
      <p className="text-xs text-muted-foreground mt-1.5 max-w-xs">
        {searchQuery ? `No se encontraron clientes para "${searchQuery}"` : "Los clientes registrados aparecerán aquí"}
      </p>
    </div>
  );
}
