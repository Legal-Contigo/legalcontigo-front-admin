"use client";

import * as React from "react";
import {
  Search,
  Plus,
  Mail,
  Calendar,
  IdCard,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  User,
  X,
  SlidersHorizontal,
  LayoutGrid,
  LayoutList,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { cn } from "@/shared/lib/utils";
import type { ApiClient } from "@/shared/lib/api/types";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ClientDirectoryProps {
  clients: ApiClient[];
  isLoading?: boolean;
  pageCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  onCreateClick: () => void;
  total?: number;
}

type ViewMode = "list" | "grid";

// ─── Avatar colours ───────────────────────────────────────────────────────────

const AVATAR_COLORS = [
  { bg: "#4FC3F7", text: "#ffffff" }, // light blue
  { bg: "#F06292", text: "#ffffff" }, // pink
  { bg: "#FFD54F", text: "#5D4037" }, // yellow
  { bg: "#81C784", text: "#ffffff" }, // green
  { bg: "#FF8A65", text: "#ffffff" }, // orange
  { bg: "#BA68C8", text: "#ffffff" }, // purple
  { bg: "#4DB6AC", text: "#ffffff" }, // teal
  { bg: "#E57373", text: "#ffffff" }, // red
  { bg: "#64B5F6", text: "#ffffff" }, // blue
  { bg: "#AED581", text: "#ffffff" }, // light green
  { bg: "#FFB74D", text: "#ffffff" }, // amber
  { bg: "#9575CD", text: "#ffffff" }, // deep purple
];

function getAvatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitials(client: ApiClient) {
  const first = client.name?.[0] ?? "";
  const last = client.last_name?.[0] ?? "";
  return (first + last).toUpperCase();
}

function getFullName(client: ApiClient) {
  return [client.name, client.second_name, client.last_name, client.second_last_name]
    .filter(Boolean)
    .join(" ");
}

function getGenderLabel(g: string) {
  const map: Record<string, string> = { M: "Masculino", F: "Femenino", O: "Otro" };
  return map[g] ?? g;
}

function getDocTypeLabel(t: string) {
  const map: Record<string, string> = {
    V: "Venezolano",
    E: "Extranjero",
    J: "Jurídico",
    G: "Gubernamental",
    P: "Pasaporte",
  };
  return map[t] ?? t;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Group clients alphabetically by last_name first letter */
function groupByAlphabet(clients: ApiClient[]) {
  const groups = new Map<string, ApiClient[]>();
  for (const c of clients) {
    const letter = (c.last_name?.[0] ?? c.name?.[0] ?? "#").toUpperCase();
    if (!groups.has(letter)) groups.set(letter, []);
    groups.get(letter)!.push(c);
  }
  // Sort groups and clients within each group
  const sorted = new Map(
    [...groups.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([letter, items]) => [
        letter,
        items.sort((a, b) =>
          (a.last_name ?? a.name).localeCompare(b.last_name ?? b.name),
        ),
      ]),
  );
  return sorted;
}

/** Quick alphabet jump letters from grouped data */
function getAlphabetLetters(groups: Map<string, ApiClient[]>) {
  const all = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const active = new Set(groups.keys());
  return all.map((l) => ({ letter: l, active: active.has(l) }));
}

// ─── Loading skeleton ─────────────────────────────────────────────────────────

function DirectorySkeleton() {
  return (
    <div className="space-y-4 p-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-2">
          <Skeleton className="h-11 w-11 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Selected Client Drawer ───────────────────────────────────────────────────

function ClientDetailPanel({
  client,
  onClose,
}: {
  client: ApiClient;
  onClose: () => void;
}) {
  const fullName = getFullName(client);
  const initials = getInitials(client);
  const color = getAvatarColor(fullName);

  return (
    <div className="w-full lg:w-80 shrink-0 border-l border-border/50 bg-background overflow-y-auto animate-fade-in absolute inset-0 z-20 lg:relative lg:inset-auto lg:z-auto">
      {/* Header */}
      <div className="relative">
        {/* Curve background */}
        <div
          className="h-28 rounded-b-[2rem]"
          style={{ backgroundColor: color.bg + "30" }}
        />
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 rounded-full bg-background/80 hover:bg-background shadow-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
        {/* Avatar */}
        <div className="absolute left-1/2 -translate-x-1/2 -bottom-10">
          <div
            className="h-20 w-20 rounded-full flex items-center justify-center text-2xl font-bold shadow-lg ring-4 ring-background"
            style={{ backgroundColor: color.bg, color: color.text }}
          >
            {initials}
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="pt-14 px-5 pb-5 text-center">
        <h3 className="text-lg font-bold text-foreground leading-tight">
          {fullName}
        </h3>
        <p className="text-sm text-muted-foreground mt-1">{client.email}</p>

        {/* Quick info chips */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 mt-3">
          <Badge variant="outline" className="text-[11px] gap-1">
            <IdCard className="h-3 w-3" />
            {client.type}-{client.identification}
          </Badge>
          <Badge variant="outline" className="text-[11px]">
            {getGenderLabel(client.gender)}
          </Badge>
        </div>
      </div>

      {/* Details */}
      <div className="px-5 pb-6 space-y-1">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
          Información de contacto
        </h4>

        <DetailRow
          icon={<Mail className="h-4 w-4" />}
          label="Email"
          value={client.email}
        />
        <DetailRow
          icon={<IdCard className="h-4 w-4" />}
          label="Documento"
          value={`${getDocTypeLabel(client.type)} · ${client.identification}`}
        />
        <DetailRow
          icon={<Calendar className="h-4 w-4" />}
          label="Fecha de nacimiento"
          value={
            client.year_of_birth
              ? new Date(client.year_of_birth).toLocaleDateString("es-VE", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })
              : "—"
          }
        />
        <DetailRow
          icon={<Calendar className="h-4 w-4" />}
          label="Registrado"
          value={
            client.created_at
              ? new Date(client.created_at).toLocaleDateString("es-VE", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })
              : "—"
          }
        />
        {client.last_login && (
          <DetailRow
            icon={<User className="h-4 w-4" />}
            label="Último acceso"
            value={new Date(client.last_login).toLocaleDateString("es-VE", {
              year: "numeric",
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          />
        )}
      </div>

      {/* Subscription badge */}
      {client.subscription_id && (
        <div className="px-5 pb-5">
          <div className="rounded-lg bg-petroleo/5 p-3">
            <span className="text-xs font-semibold text-petroleo">Suscripción</span>
            <p className="text-sm font-medium text-foreground mt-0.5">
              ID #{client.subscription_id}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 py-2.5 px-2 rounded-lg hover:bg-muted/40 transition-colors group">
      <div className="text-muted-foreground mt-0.5 group-hover:text-petroleo transition-colors">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm text-foreground truncate">{value}</p>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function ClientDirectory({
  clients,
  isLoading = false,
  pageCount,
  currentPage,
  onPageChange,
  onCreateClick,
  total,
}: ClientDirectoryProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedClient, setSelectedClient] = React.useState<ApiClient | null>(null);
  const [viewMode, setViewMode] = React.useState<ViewMode>("list");
  const sectionRefs = React.useRef<Map<string, HTMLDivElement>>(new Map());

  // Filter clients by search
  const filteredClients = React.useMemo(() => {
    if (!searchQuery.trim()) return clients;
    const q = searchQuery.toLowerCase();
    return clients.filter((c) => {
      const full = getFullName(c).toLowerCase();
      const email = c.email?.toLowerCase() ?? "";
      const ident = c.identification?.toLowerCase() ?? "";
      return full.includes(q) || email.includes(q) || ident.includes(q);
    });
  }, [clients, searchQuery]);

  // Group alphabetically
  const groups = React.useMemo(
    () => groupByAlphabet(filteredClients),
    [filteredClients],
  );
  const alphabetLetters = React.useMemo(
    () => getAlphabetLetters(groups),
    [groups],
  );

  // Jump to letter
  const scrollToLetter = (letter: string) => {
    const el = sectionRefs.current.get(letter);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex flex-col h-full">
        {/* ── Search header (Google Contacts style) ── */}
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm pb-2">
          <div className="relative flex items-center gap-2 mx-auto max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground pointer-events-none" />
              <Input
                placeholder="Buscar clientes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-10 h-11 rounded-full border-border/60 bg-muted/40 focus:bg-background shadow-sm text-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <div className="flex items-center rounded-lg border border-border/60 bg-background p-0.5 shadow-sm">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setViewMode("list")}
                    className={cn(
                      "p-1.5 rounded-md transition-all",
                      viewMode === "list"
                        ? "bg-petroleo text-white shadow-sm"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <LayoutList className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Lista</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setViewMode("grid")}
                    className={cn(
                      "p-1.5 rounded-md transition-all",
                      viewMode === "grid"
                        ? "bg-petroleo text-white shadow-sm"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Tarjetas</TooltipContent>
              </Tooltip>
            </div>
          </div>

          {/* Stats bar */}
          <div className="flex items-center justify-between mt-2 px-1">
            <p className="text-xs text-muted-foreground">
              {filteredClients.length} contacto{filteredClients.length !== 1 ? "s" : ""}
              {total != null && filteredClients.length !== total && (
                <span> de {total} total</span>
              )}
            </p>
            {searchQuery && (
              <p className="text-xs text-muted-foreground">
                Filtrando por &quot;{searchQuery}&quot;
              </p>
            )}
          </div>
        </div>

        {/* ── Content ── */}
        <div className="flex flex-1 min-h-0 mt-1">
          {/* Alphabet sidebar */}
          <div className="hidden md:flex flex-col items-center w-7 shrink-0 py-1 mr-1 select-none">
            {alphabetLetters.map(({ letter, active }) => (
              <button
                key={letter}
                onClick={() => active && scrollToLetter(letter)}
                disabled={!active}
                className={cn(
                  "text-[10px] font-bold leading-none py-0.75 w-full text-center rounded-sm transition-colors",
                  active
                    ? "text-petroleo hover:bg-petroleo/10 cursor-pointer"
                    : "text-muted-foreground/30 cursor-default",
                )}
              >
                {letter}
              </button>
            ))}
          </div>

          {/* Main list / grid + optional detail panel */}
          <div className="flex flex-1 min-w-0 overflow-hidden rounded-xl border border-border/50 bg-background shadow-sm">
            {/* Contact list area */}
            <div className="flex-1 min-w-0 overflow-y-auto">
              {isLoading ? (
                <DirectorySkeleton />
              ) : filteredClients.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mb-4">
                    <User className="h-7 w-7 text-muted-foreground" />
                  </div>
                  <p className="text-sm font-semibold text-foreground">
                    {searchQuery ? "Sin resultados" : "Sin clientes"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1.5 max-w-xs">
                    {searchQuery
                      ? `No se encontraron clientes para "${searchQuery}"`
                      : "Los clientes registrados aparecerán aquí"}
                  </p>
                </div>
              ) : viewMode === "list" ? (
                /* ──── LIST VIEW ──── */
                <div className="divide-y divide-border/30">
                  {Array.from(groups.entries()).map(([letter, groupClients]) => (
                    <div
                      key={letter}
                      ref={(el) => {
                        if (el) sectionRefs.current.set(letter, el);
                      }}
                    >
                      {/* Letter header */}
                      <div className="sticky top-0 z-5 bg-muted/50 backdrop-blur-sm px-4 py-1.5 border-b border-border/20">
                        <span className="text-sm font-bold text-petroleo">
                          {letter}
                        </span>
                      </div>
                      {/* Contacts in this letter group */}
                      {groupClients.map((client) => {
                        const fullName = getFullName(client);
                        const initials = getInitials(client);
                        const color = getAvatarColor(fullName);
                        const isSelected = selectedClient?.id === client.id;

                        return (
                          <button
                            key={client.id}
                            onClick={() => setSelectedClient(isSelected ? null : client)}
                            className={cn(
                              "w-full flex items-center gap-4 px-4 py-3 text-left transition-colors relative group",
                              isSelected
                                ? "bg-petroleo/5"
                                : "hover:bg-muted/50",
                            )}
                          >
                            {/* Coloured avatar */}
                            <Avatar size="lg">
                              <AvatarFallback
                                className="text-sm font-bold"
                                style={{
                                  backgroundColor: color.bg,
                                  color: color.text,
                                }}
                              >
                                {initials}
                              </AvatarFallback>
                            </Avatar>

                            {/* Name & meta */}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-foreground truncate">
                                {fullName}
                              </p>
                              <p className="text-xs text-muted-foreground truncate mt-0.5">
                                {client.email}
                              </p>
                            </div>

                            {/* Right meta */}
                            <div className="hidden sm:flex items-center gap-2 shrink-0">
                              <Badge
                                variant="outline"
                                className="text-[10px] h-5 px-1.5 font-medium"
                              >
                                {client.type}-{client.identification}
                              </Badge>
                            </div>

                            {/* Selection indicator */}
                            {isSelected && (
                              <div className="absolute left-0 top-0 bottom-0 w-0.75 bg-petroleo rounded-r-full" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              ) : (
                /* ──── GRID VIEW ──── */
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 p-4">
                  {filteredClients
                    .sort((a, b) =>
                      (a.last_name ?? a.name).localeCompare(b.last_name ?? b.name),
                    )
                    .map((client) => {
                      const fullName = getFullName(client);
                      const initials = getInitials(client);
                      const color = getAvatarColor(fullName);
                      const isSelected = selectedClient?.id === client.id;

                      return (
                        <button
                          key={client.id}
                          onClick={() =>
                            setSelectedClient(isSelected ? null : client)
                          }
                          className={cn(
                            "flex flex-col items-center gap-2 p-4 rounded-xl border border-border/40 transition-all text-center group",
                            isSelected
                              ? "bg-petroleo/5 border-petroleo/30 shadow-sm"
                              : "hover:bg-muted/50 hover:shadow-sm",
                          )}
                        >
                          <div
                            className="h-14 w-14 rounded-full flex items-center justify-center text-lg font-bold shadow-sm"
                            style={{
                              backgroundColor: color.bg,
                              color: color.text,
                            }}
                          >
                            {initials}
                          </div>
                          <div className="min-w-0 w-full">
                            <p className="text-sm font-semibold text-foreground truncate">
                              {client.name} {client.last_name}
                            </p>
                            <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                              {client.email}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                </div>
              )}
            </div>

            {/* Detail panel (right side) */}
            {selectedClient && (
              <ClientDetailPanel
                client={selectedClient}
                onClose={() => setSelectedClient(null)}
              />
            )}
          </div>
        </div>

        {/* ── Pagination ── */}
        {pageCount > 1 && (
          <div className="flex items-center justify-between pt-3">
            <p className="text-xs text-muted-foreground tabular-nums">
              Página {currentPage} de {pageCount}
            </p>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                disabled={currentPage <= 1}
                onClick={() => onPageChange(1)}
              >
                <ChevronsLeft className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                disabled={currentPage <= 1}
                onClick={() => onPageChange(currentPage - 1)}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                disabled={currentPage >= pageCount}
                onClick={() => onPageChange(currentPage + 1)}
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                disabled={currentPage >= pageCount}
                onClick={() => onPageChange(pageCount)}
              >
                <ChevronsRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}

        {/* ── FAB (Floating Action Button) ── */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={onCreateClick}
              className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-30 h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-petroleo text-white shadow-xl flex items-center justify-center hover:bg-petroleo/90 hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200"
            >
              <Plus className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="left">Nuevo Cliente</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
