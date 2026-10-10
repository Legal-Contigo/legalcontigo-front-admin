"use client";

import * as React from "react";
import {
  ArrowDownLeft,
  ArrowRightLeft,
  ArrowUpRight,
  RefreshCw,
  SlidersHorizontal,
  Search,
  Filter,
  X,
  Loader2,
} from "lucide-react";

import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { DatePicker } from "@/shared/components/ui/date-picker";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";

import { getMovement, getMovements } from "@/shared/lib/api";
import type { ApiMovementDetail } from "@/shared/lib/api";
import { handleActionError } from "@/shared/lib/forms";
import type { TreasuryMovement, TreasuryMovementType } from "../types";
import { mapApiMovementToTreasuryMovement } from "../lib/mappers";

import { MovementDetailDialog } from "./movement-detail-dialog";
import { MovementRowItem } from "./movement-row-item";

interface TreasuryMovementsTableProps {
  initialMovements?: TreasuryMovement[];
}

export function TreasuryMovementsTable({ initialMovements = [] }: TreasuryMovementsTableProps) {
  const [movements, setMovements] = React.useState<TreasuryMovement[]>(initialMovements);
  const [isLoading, setIsLoading] = React.useState(false);
  const [page, setPage] = React.useState(1);
  const [lastPage, setLastPage] = React.useState(1);
  const [total, setTotal] = React.useState(initialMovements.length);

  const [search, setSearch] = React.useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [filterType, setFilterType] = React.useState<TreasuryMovementType | "all">("all");
  const [startDate, setStartDate] = React.useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = React.useState<Date | undefined>(undefined);

  // Modal de detalle
  const [selectedMovementId, setSelectedMovementId] = React.useState<string | number | null>(null);
  const [detailLoading, setDetailLoading] = React.useState(false);
  const [movementDetail, setMovementDetail] = React.useState<ApiMovementDetail | null>(null);

  // Reset de página al cambiar filtros
  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch, filterType, startDate, endDate]);

  // Carga reactiva desde el backend
  React.useEffect(() => {
    let isCancelled = false;

    async function fetchFilteredMovements() {
      setIsLoading(true);
      try {
        const pad = (n: number) => String(n).padStart(2, "0");
        const formatDateParam = (d: Date) =>
          `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

        const res = await getMovements({
          page,
          per_page: 15,
          search: debouncedSearch.trim() || undefined,
          type: filterType === "all" ? undefined : filterType,
          start_date: startDate ? formatDateParam(startDate) : undefined,
          end_date: endDate ? formatDateParam(endDate) : undefined,
        });

        if (isCancelled) return;

        if (res && res.data) {
          const rawList = res.data || [];
          setMovements(rawList.map(mapApiMovementToTreasuryMovement));
          setTotal(res.total ?? rawList.length);
          setLastPage(res.last_page ?? 1);
        }
      } catch (err) {
        if (!isCancelled) {
          console.error("Error cargando movimientos de tesorería:", err);
          handleActionError(err, "No se pudieron cargar los movimientos");
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchFilteredMovements();

    return () => {
      isCancelled = true;
    };
  }, [page, debouncedSearch, filterType, startDate, endDate]);

  const handleOpenDetail = async (id: string | number) => {
    setSelectedMovementId(id);
    setDetailLoading(true);
    setMovementDetail(null);
    try {
      const res = await getMovement(id);
      if (res && res.data) {
        setMovementDetail(res.data);
      }
    } catch (err) {
      console.error("Error al cargar detalle del movimiento:", err);
      handleActionError(err, "No se pudo cargar el detalle del movimiento");
    } finally {
      setDetailLoading(false);
    }
  };

  function renderTypeBadge(type: string) {
    switch (type) {
      case "abono":
      case "platform_reception":
      case "income_payment":
        return (
          <Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-500/20 gap-1 text-xs font-semibold">
            <ArrowDownLeft className="h-3 w-3" /> Abono
          </Badge>
        );
      case "conversion":
        return (
          <Badge className="bg-purple-500/10 text-purple-600 hover:bg-purple-500/20 border-purple-500/20 gap-1 text-xs font-semibold">
            <RefreshCw className="h-3 w-3" /> Conversión
          </Badge>
        );
      case "transferencia":
      case "transfer":
        return (
          <Badge className="bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 border-blue-500/20 gap-1 text-xs font-semibold">
            <ArrowRightLeft className="h-3 w-3" /> Transferencia
          </Badge>
        );
      case "gasto":
      case "fee":
        return (
          <Badge className="bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 border-rose-500/20 gap-1 text-xs font-semibold">
            <ArrowUpRight className="h-3 w-3" /> Gasto
          </Badge>
        );
      case "ajuste":
      case "adjustment":
        return (
          <Badge className="bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 border-amber-500/20 gap-1 text-xs font-semibold">
            <SlidersHorizontal className="h-3 w-3" /> Ajuste
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="gap-1 text-xs uppercase font-medium">
            {type}
          </Badge>
        );
    }
  }

  const hasActiveFilters = Boolean(startDate || endDate || search || filterType !== "all");

  return (
    <>
      <Card className="border-border/60 shadow-xs">
        <CardHeader className="p-4 sm:p-6 pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
                  Movimientos recientes
                </CardTitle>
                {isLoading && <Loader2 className="h-4 w-4 animate-spin text-petroleo" />}
              </div>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Recepciones, transferencias, conversiones, cargos, ajustes y gastos registrados.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              {/* Rango de fechas */}
              <div className="flex flex-wrap items-center gap-1.5 bg-muted/40 p-1 rounded-xl border border-border/50 text-xs w-full sm:w-auto">
                <div className="w-full sm:w-36">
                  <DatePicker
                    value={startDate}
                    onChange={setStartDate}
                    placeholder="Desde"
                    className="h-8 text-xs bg-background border-border/60"
                  />
                </div>
                <span className="text-muted-foreground text-xs hidden sm:inline">—</span>
                <div className="w-full sm:w-36">
                  <DatePicker
                    value={endDate}
                    onChange={setEndDate}
                    placeholder="Hasta"
                    className="h-8 text-xs bg-background border-border/60"
                  />
                </div>
                {(startDate || endDate) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setStartDate(undefined);
                      setEndDate(undefined);
                    }}
                    className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground rounded-lg ml-auto sm:ml-0"
                    title="Limpiar fechas"
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>

              {/* Búsqueda */}
              <div className="relative w-full sm:w-56">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar movimiento..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 text-xs sm:text-sm h-9 w-full"
                />
              </div>
            </div>
          </div>

          {/* Chips de filtro por tipo */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2 overflow-x-auto no-scrollbar">
            <span className="text-xs text-muted-foreground flex items-center gap-1 mr-1 shrink-0">
              <Filter className="h-3.5 w-3.5" /> Filtrar:
            </span>
            {(
              [
                { key: "all", label: "Todos" },
                { key: "abono", label: "Abono" },
                { key: "conversion", label: "Conversión" },
                { key: "transferencia", label: "Transferencia" },
                { key: "gasto", label: "Gasto" },
                { key: "ajuste", label: "Ajuste" },
              ] as const
            ).map((item) => (
              <Button
                key={item.key}
                variant={filterType === item.key ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType(item.key)}
                className={`h-7 text-xs px-2.5 rounded-full shrink-0 ${
                  filterType === item.key ? "bg-petroleo hover:bg-petroleo/90" : ""
                }`}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {movements.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm text-muted-foreground">
                {hasActiveFilters
                  ? "No se encontraron movimientos para los filtros seleccionados."
                  : "No hay movimientos registrados en la tesorería."}
              </p>
              {hasActiveFilters && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setStartDate(undefined);
                    setEndDate(undefined);
                    setSearch("");
                    setFilterType("all");
                  }}
                  className="h-8 text-xs"
                >
                  Limpiar filtros
                </Button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-border/60">
              {movements.map((mov) => (
                <MovementRowItem
                  key={mov.id}
                  mov={mov}
                  renderTypeBadge={renderTypeBadge}
                  onOpenDetail={handleOpenDetail}
                />
              ))}
            </div>
          )}

          {/* Paginación */}
          {lastPage > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t border-border/60 text-xs text-muted-foreground">
              <span>
                Página <strong className="text-foreground">{page}</strong> de{" "}
                <strong className="text-foreground">{lastPage}</strong> ({total} movimientos en total)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1 || isLoading}
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  className="h-8 text-xs px-3"
                >
                  Anterior
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= lastPage || isLoading}
                  onClick={() => setPage((p) => Math.min(p + 1, lastPage))}
                  className="h-8 text-xs px-3"
                >
                  Siguiente
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de Detalle Completo */}
      <MovementDetailDialog
        open={selectedMovementId !== null}
        onOpenChange={(open) => !open && setSelectedMovementId(null)}
        movementId={selectedMovementId}
        movementDetail={movementDetail}
        isLoading={detailLoading}
        renderTypeBadge={renderTypeBadge}
      />
    </>
  );
}
