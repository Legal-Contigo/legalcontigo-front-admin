"use client";

import * as React from "react";
import {
  ArrowDownLeft,
  ArrowRightLeft,
  ArrowUpRight,
  RefreshCw,
  Search,
  Filter,
} from "lucide-react";

import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";

import type { TreasuryMovement, TreasuryMovementType } from "../types";

interface TreasuryMovementsTableProps {
  movements: TreasuryMovement[];
}

export function TreasuryMovementsTable({ movements }: TreasuryMovementsTableProps) {
  const [search, setSearch] = React.useState("");
  const [filterType, setFilterType] = React.useState<TreasuryMovementType | "all">("all");

  const filteredMovements = React.useMemo(() => {
    return movements.filter((m) => {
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
        }
      }

      const term = search.toLowerCase().trim();
      if (!term) return matchesType;

      const matchesSearch =
        m.concept?.toLowerCase().includes(term) ||
        m.reference?.toLowerCase().includes(term) ||
        m.sourceAccountName?.toLowerCase().includes(term) ||
        m.destinationAccountName?.toLowerCase().includes(term);

      return matchesType && matchesSearch;
    });
  }, [movements, filterType, search]);

  function renderTypeBadge(type: string) {
    switch (type) {
      case "abono":
      case "platform_reception":
      case "income_payment":
        return (
          <Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-500/20 gap-1 text-xs">
            <ArrowDownLeft className="h-3 w-3" /> Abono
          </Badge>
        );
      case "conversion":
        return (
          <Badge className="bg-purple-500/10 text-purple-600 hover:bg-purple-500/20 border-purple-500/20 gap-1 text-xs">
            <RefreshCw className="h-3 w-3" /> Conversión
          </Badge>
        );
      case "transferencia":
      case "transfer":
        return (
          <Badge className="bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 border-blue-500/20 gap-1 text-xs">
            <ArrowRightLeft className="h-3 w-3" /> Transferencia
          </Badge>
        );
      case "gasto":
      case "fee":
        return (
          <Badge className="bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 border-rose-500/20 gap-1 text-xs">
            <ArrowUpRight className="h-3 w-3" /> Gasto
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="gap-1 text-xs">
            {type}
          </Badge>
        );
    }
  }

  return (
    <Card className="border-border/60 shadow-xs">
      <CardHeader className="p-4 sm:p-6 pb-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
              Movimientos recientes
            </CardTitle>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Recepciones, transferencias, conversiones, cargos y gastos registrados.
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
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
            {filteredMovements.map((mov) => (
              <div
                key={mov.id}
                className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-muted/30 transition-colors"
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
                  </div>

                  <p className="text-sm font-medium text-foreground truncate">
                    {mov.concept || "Movimiento de tesorería"}
                  </p>

                  <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-1.5 break-words">
                    {mov.sourceAccountName && (
                      <span>Origen: <strong className="text-foreground">{mov.sourceAccountName}</strong></span>
                    )}
                    {mov.sourceAccountName && mov.destinationAccountName && <span>➔</span>}
                    {mov.destinationAccountName && (
                      <span>Destino: <strong className="text-foreground">{mov.destinationAccountName}</strong></span>
                    )}
                  </div>
                </div>

                {/* Monto y Tasa */}
                <div className="text-left sm:text-right shrink-0 space-y-0.5 border-t sm:border-t-0 pt-2 sm:pt-0 border-border/40">
                  {mov.type === "conversion" ? (
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center sm:justify-end gap-x-1.5 text-xs sm:text-base font-bold text-foreground">
                        <span className="text-rose-600 dark:text-rose-400">-{mov.operationAmount.toLocaleString("es-VE")} {mov.operationCurrency}</span>
                        <span className="text-muted-foreground font-normal">➔</span>
                        <span className="text-emerald-600 dark:text-emerald-400">+{mov.creditedAmount?.toLocaleString("es-VE")} {mov.creditedCurrency}</span>
                      </div>
                      {mov.implicitRate && (
                        <p className="text-[11px] font-medium text-purple-600 dark:text-purple-400 break-words">
                          Tasa: 1 {mov.operationCurrency} = {mov.implicitRate.toLocaleString("es-VE")} {mov.creditedCurrency}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div>
                      <p
                        className={`text-base font-bold ${
                          mov.type === "abono"
                            ? "text-emerald-600 dark:text-emerald-400"
                            : mov.type === "gasto"
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-foreground"
                        }`}
                      >
                        {mov.type === "abono" ? "+" : mov.type === "gasto" ? "-" : ""}
                        {mov.operationAmount.toLocaleString("es-VE", {
                          minimumFractionDigits: 2,
                        })}{" "}
                        <span className="text-xs">{mov.operationCurrency}</span>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
