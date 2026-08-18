"use client";

import * as React from "react";
import {
  ArrowDownLeft,
  ArrowRightLeft,
  ArrowUpRight,
  RefreshCw,
  Search,
  Filter,
  Eye,
  Loader2,
  FileText,
  Building2,
  Calendar,
  Tag,
} from "lucide-react";

import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/components/ui/dialog";

import { getMovement, getAccountCurrencyCode } from "@/shared/lib/api";
import type { ApiMovementDetail } from "@/shared/lib/api";
import { handleActionError } from "@/shared/lib/forms";
import type { TreasuryMovement, TreasuryMovementType } from "../types";

interface TreasuryMovementsTableProps {
  movements: TreasuryMovement[];
}

export function TreasuryMovementsTable({ movements }: TreasuryMovementsTableProps) {
  const [search, setSearch] = React.useState("");
  const [filterType, setFilterType] = React.useState<TreasuryMovementType | "all">("all");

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
        m.destinationAccountName?.toLowerCase().includes(term) ||
        m.accountName?.toLowerCase().includes(term);

      return matchesType && matchesSearch;
    });
  }, [movements, filterType, search]);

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
                      {mov.accountName ? (
                        <span>Cuenta: <strong className="text-foreground">{mov.accountName}</strong></span>
                      ) : (
                        <>
                          {mov.sourceAccountName && (
                            <span>Origen: <strong className="text-foreground">{mov.sourceAccountName}</strong></span>
                          )}
                          {mov.sourceAccountName && mov.destinationAccountName && <span>➔</span>}
                          {mov.destinationAccountName && (
                            <span>Destino: <strong className="text-foreground">{mov.destinationAccountName}</strong></span>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {/* Monto, Tasa y Botón Detalle */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-border/40">
                    <div className="text-left sm:text-right space-y-0.5">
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
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de Detalle Completo (GET /api/v1/movements/{id}) */}
      <Dialog open={selectedMovementId !== null} onOpenChange={(open) => !open && setSelectedMovementId(null)}>
        <DialogContent className="max-w-xl rounded-2xl p-6 overflow-hidden">
          <DialogHeader className="pb-3 border-b border-border/50">
            <DialogTitle className="text-lg font-bold text-petroleo flex items-center gap-2">
              <FileText className="h-5 w-5 text-petroleo" />
              Detalle del Movimiento #{selectedMovementId}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Información contable y asientos generados en el backend
            </DialogDescription>
          </DialogHeader>

          {detailLoading ? (
            <div className="flex flex-col items-center justify-center py-10 gap-2 text-muted-foreground">
              <Loader2 className="h-7 w-7 animate-spin text-petroleo" />
              <span className="text-xs">Cargando datos extendidos del movimiento...</span>
            </div>
          ) : movementDetail ? (
            <div className="space-y-5 pt-3">
              {/* Bloque de Cabecera */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3.5 bg-muted/40 rounded-xl border border-border/50 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[11px]">Tipo de Movimiento</span>
                  <span className="font-semibold">{renderTypeBadge(movementDetail.type)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px] flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> Fecha Efectiva
                  </span>
                  <span className="font-medium text-foreground">{movementDetail.effective_at}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px] flex items-center gap-1">
                    <Tag className="h-3 w-3" /> Referencia
                  </span>
                  <span className="font-mono font-semibold text-foreground">{movementDetail.reference || "N/A"}</span>
                </div>
              </div>

              {/* Descripción y Notas */}
              <div className="space-y-1.5 text-xs">
                <span className="font-semibold text-foreground block">Descripción / Concepto:</span>
                <p className="p-2.5 rounded-lg bg-background border border-border/50 text-muted-foreground">
                  {movementDetail.description || "Sin descripción proporcionada."}
                </p>
                {movementDetail.notes && (
                  <div className="pt-1">
                    <span className="font-semibold text-foreground block">Notas adicionales:</span>
                    <p className="p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/20 text-amber-900 dark:text-amber-300 text-xs">
                      {movementDetail.notes}
                    </p>
                  </div>
                )}
              </div>

              {/* Cargos e Impuestos Adicionales */}
              {(Number(movementDetail.fee_amount || 0) > 0 || Number(movementDetail.tax_amount || 0) > 0) && (
                <div className="flex gap-4 p-3 rounded-xl bg-muted/30 border border-border/40 text-xs">
                  {Number(movementDetail.fee_amount || 0) > 0 && (
                    <div>
                      <span className="text-muted-foreground block text-[11px]">Comisión Total (Fee):</span>
                      <span className="font-bold text-rose-600">{Number(movementDetail.fee_amount).toLocaleString("es-VE")}</span>
                    </div>
                  )}
                  {Number(movementDetail.tax_amount || 0) > 0 && (
                    <div>
                      <span className="text-muted-foreground block text-[11px]">Impuesto Total (IGTF):</span>
                      <span className="font-bold text-amber-600">{Number(movementDetail.tax_amount).toLocaleString("es-VE")}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Asientos Contables / Detalles IN - OUT */}
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-petroleo" /> Asientos Contables (Detalles)
                </span>

                <div className="divide-y divide-border/50 border border-border/60 rounded-xl overflow-hidden text-xs bg-background">
                  {movementDetail.details && movementDetail.details.length > 0 ? (
                    movementDetail.details.map((detail) => (
                      <div key={detail.id} className="p-3 flex items-center justify-between gap-3 hover:bg-muted/20">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <Badge
                              className={
                                detail.type === "IN"
                                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-300"
                                  : "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-300"
                              }
                            >
                              {detail.type === "IN" ? "ENTRADA (IN)" : "SALIDA (OUT)"}
                            </Badge>
                            <span className="font-bold text-foreground">
                              {detail.account?.name || `Cuenta #${detail.account_id}`}
                            </span>
                          </div>
                          {detail.account?.nro_account && (
                            <span className="text-[11px] text-muted-foreground block font-mono">
                              Nro: {detail.account.nro_account}
                            </span>
                          )}
                        </div>

                        <div className="text-right space-y-0.5">
                          <span className={`font-extrabold text-sm ${detail.type === "IN" ? "text-emerald-600" : "text-rose-600"}`}>
                            {detail.type === "IN" ? "+" : "-"}{Number(detail.amount).toLocaleString("es-VE", { minimumFractionDigits: 2 })} {getAccountCurrencyCode(detail.account)}
                          </span>
                          {detail.currency_amount && (
                            <span className="text-[11px] text-blue-600 dark:text-blue-400 block font-medium">
                              Monto Divisa: {Number(detail.currency_amount).toLocaleString("es-VE", { minimumFractionDigits: 2 })}
                            </span>
                          )}
                          {detail.exchange_rate && (
                            <span className="text-[11px] text-purple-600 dark:text-purple-400 block font-medium">
                              Tasa: {Number(detail.exchange_rate).toLocaleString("es-VE")}
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center text-muted-foreground">Sin líneas contables detalladas.</div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-6 text-center text-xs text-muted-foreground">No se pudieron cargar los datos del movimiento.</div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
