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
  Eye,
  Calendar as CalendarIcon,
  X,
} from "lucide-react";

import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { DatePicker } from "@/shared/components/ui/date-picker";

import { getMovement } from "@/shared/lib/api";
import type { ApiMovementDetail } from "@/shared/lib/api";
import { handleActionError } from "@/shared/lib/forms";
import type { TreasuryMovement, TreasuryMovementType } from "../types";

import { MovementDetailDialog } from "./movement-detail-dialog";

interface TreasuryMovementsTableProps {
  movements: TreasuryMovement[];
}

export function TreasuryMovementsTable({ movements }: TreasuryMovementsTableProps) {
  const [search, setSearch] = React.useState("");
  const [filterType, setFilterType] = React.useState<TreasuryMovementType | "all">("all");
  const [startDate, setStartDate] = React.useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = React.useState<Date | undefined>(undefined);

  // Estado para el modal de detalle del movimiento (obtenido via GET /api/v1/movements/{id})
  const [selectedMovementId, setSelectedMovementId] = React.useState<string | number | null>(null);
  const [detailLoading, setDetailLoading] = React.useState(false);
  const [movementDetail, setMovementDetail] = React.useState<ApiMovementDetail | null>(null);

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

  const filteredMovements = React.useMemo(() => {
    return movements.filter((m) => {
      // 1. Filtro por tipo
      let matchesType = filterType === "all";
      if (!matchesType) {
        const t = (m.type || m.backendType || "").toLowerCase();
        if (filterType === "abono") {
          matchesType = t === "abono" || t === "platform_reception" || t === "income_payment";
        } else if (filterType === "gasto") {
          matchesType = t === "gasto" || t === "fee";
        } else if (filterType === "transferencia") {
          matchesType = t === "transferencia" || t === "transfer";
        } else if (filterType === "conversion") {
          matchesType = t === "conversion";
        } else if (filterType === "ajuste") {
          matchesType = t === "ajuste" || t === "adjustment";
        }
      }

      // 2. Filtro por fecha con objeto Date
      let matchesDate = true;
      if (startDate || endDate) {
        let movDate: Date | null = null;
        if (m.effectiveDate && m.effectiveDate !== "Sin fecha") {
          const parts = m.effectiveDate.split(/[\s,/]+/);
          if (parts.length >= 3) {
            const d = parseInt(parts[0], 10);
            const mo = parseInt(parts[1], 10) - 1;
            const y = parts[2].length === 2 ? parseInt(`20${parts[2]}`, 10) : parseInt(parts[2], 10);
            movDate = new Date(y, mo, d);
          }
        }
        if (!movDate && m.createdAt) {
          movDate = new Date(m.createdAt);
        }

        if (movDate && !isNaN(movDate.getTime())) {
          if (startDate) {
            const startCopy = new Date(startDate);
            startCopy.setHours(0, 0, 0, 0);
            const targetCopy = new Date(movDate);
            targetCopy.setHours(0, 0, 0, 0);
            if (targetCopy < startCopy) matchesDate = false;
          }
          if (endDate) {
            const endCopy = new Date(endDate);
            endCopy.setHours(23, 59, 59, 999);
            const targetCopy = new Date(movDate);
            targetCopy.setHours(0, 0, 0, 0);
            if (targetCopy > endCopy) matchesDate = false;
          }
        }
      }

      // 3. Filtro por búsqueda de texto
      const term = search.toLowerCase().trim();
      let matchesSearch = true;
      if (term) {
        matchesSearch =
          (m.concept?.toLowerCase().includes(term) ?? false) ||
          (m.reference?.toLowerCase().includes(term) ?? false) ||
          (m.sourceAccountName?.toLowerCase().includes(term) ?? false) ||
          (m.destinationAccountName?.toLowerCase().includes(term) ?? false) ||
          (m.accountName?.toLowerCase().includes(term) ?? false);
      }

      return matchesType && matchesDate && matchesSearch;
    });
  }, [movements, filterType, search, startDate, endDate]);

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

  return (
    <>
      <Card className="border-border/60 shadow-xs">
        <CardHeader className="p-4 sm:p-6 pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
                Movimientos recientes
              </CardTitle>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Recepciones, transferencias, conversiones, cargos, ajustes y gastos registrados.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              {/* Rango de fechas con DatePicker de shadcn */}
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
          {filteredMovements.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No se encontraron movimientos registrados con el filtro actual.
            </div>
          ) : (
            <div className="divide-y divide-border/60">
              {filteredMovements.map((mov) => {
                const isConversion = mov.type === "conversion" || mov.backendType === "conversion";
                const isTransfer = mov.type === "transferencia" || mov.backendType === "transfer";

                return (
                  <div
                    key={mov.id}
                    className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-muted/30 transition-colors group"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {renderTypeBadge(mov.type)}
                        <span className="text-xs text-muted-foreground">
                          {mov.effectiveDate}
                        </span>
                        {mov.reference && (
                          <span className="text-[11px] font-mono bg-muted/60 text-muted-foreground px-1.5 py-0.5 rounded shrink-0">
                            Ref: {mov.reference}
                          </span>
                        )}
                        {mov.movableType && (
                          <Badge variant="outline" className="text-[10px] bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-200">
                            Pago de Cliente #{mov.movableId || ""}
                          </Badge>
                        )}
                      </div>

                      <p className="text-sm font-medium text-foreground truncate">
                        {mov.concept || "Movimiento de tesorería"}
                      </p>

                      <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-1.5 break-words">
                        {isConversion || isTransfer ? (
                          <>
                            <span>Origen: <strong className="text-foreground">{mov.sourceAccountName || "N/A"}</strong></span>
                            <span>➔</span>
                            <span>Destino: <strong className="text-foreground">{mov.destinationAccountName || "N/A"}</strong></span>
                          </>
                        ) : mov.type === "abono" || mov.backendType === "platform_reception" ? (
                          <span>Cuenta Destino: <strong className="text-foreground">{mov.destinationAccountName || mov.accountName || "N/A"}</strong></span>
                        ) : mov.type === "gasto" || mov.backendType === "fee" ? (
                          <span>Cuenta Origen: <strong className="text-foreground">{mov.sourceAccountName || mov.accountName || "N/A"}</strong></span>
                        ) : (
                          <span>Cuenta: <strong className="text-foreground">{mov.accountName || mov.sourceAccountName || mov.destinationAccountName || "N/A"}</strong></span>
                        )}
                      </div>
                    </div>

                    {/* Monto, Tasa y Botón Detalle */}
                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-border/40">
                      <div className="text-left sm:text-right space-y-0.5">
                        {isConversion ? (
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center sm:justify-end gap-x-1.5 text-xs sm:text-base font-bold text-foreground">
                              <span className="text-rose-600 dark:text-rose-400 font-mono">
                                -{mov.operationAmount.toLocaleString("es-VE", { minimumFractionDigits: 2 })} {mov.operationCurrency}
                              </span>
                              <span className="text-muted-foreground font-normal">➔</span>
                              <span className="text-emerald-600 dark:text-emerald-400 font-mono">
                                +{Number(mov.creditedAmount ?? mov.operationAmount).toLocaleString("es-VE", { minimumFractionDigits: 2 })} {mov.creditedCurrency || mov.operationCurrency}
                              </span>
                            </div>
                            {mov.implicitRate && (
                              <p className="text-[11px] font-semibold text-purple-700 dark:text-purple-300 font-mono break-words">
                                Tasa: 1 {mov.operationCurrency} = {Number(mov.implicitRate).toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} {mov.creditedCurrency || ""}
                              </p>
                            )}
                          </div>
                        ) : isTransfer ? (
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center sm:justify-end gap-x-1.5 text-xs sm:text-base font-bold text-foreground">
                              <span className="text-rose-600 dark:text-rose-400 font-mono">
                                -{mov.operationAmount.toLocaleString("es-VE", { minimumFractionDigits: 2 })} {mov.operationCurrency}
                              </span>
                              {mov.creditedAmount && mov.creditedCurrency && (
                                <>
                                  <span className="text-muted-foreground font-normal">➔</span>
                                  <span className="text-emerald-600 dark:text-emerald-400 font-mono">
                                    +{Number(mov.creditedAmount).toLocaleString("es-VE", { minimumFractionDigits: 2 })} {mov.creditedCurrency}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div>
                            <p
                              className={`text-base font-bold font-mono ${
                                mov.type === "abono" || mov.backendType === "platform_reception"
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : mov.type === "gasto" || mov.backendType === "fee"
                                  ? "text-rose-600 dark:text-rose-400"
                                  : "text-foreground"
                              }`}
                            >
                              {mov.type === "abono" || mov.backendType === "platform_reception" ? "+" : mov.type === "gasto" || mov.backendType === "fee" ? "-" : ""}
                              {mov.operationAmount.toLocaleString("es-VE", {
                                minimumFractionDigits: 2,
                              })}{" "}
                              <span className="text-xs">{mov.operationCurrency}</span>
                            </p>
                          </div>
                        )}
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenDetail(mov.id)}
                        className="h-8 px-2.5 text-xs text-muted-foreground hover:text-petroleo hover:bg-petroleo/10"
                        title="Ver detalle completo"
                      >
                        <Eye className="h-4 w-4" />
                        <span className="sr-only sm:not-sr-only sm:ml-1.5">Detalle</span>
                      </Button>
                    </div>
                  </div>
                );
              })}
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

