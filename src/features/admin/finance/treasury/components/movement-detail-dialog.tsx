"use client";

import * as React from "react";
import {
  FileText,
  Calendar,
  Tag,
  Building2,
  RefreshCw,
  SlidersHorizontal,
  Loader2,
} from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/components/ui/dialog";
import { getAccountCurrencyCode, type ApiMovementDetail } from "@/shared/lib/api";

interface MovementDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  movementId: string | number | null;
  movementDetail: ApiMovementDetail | null;
  isLoading: boolean;
  renderTypeBadge: (type: string) => React.ReactNode;
}

export function MovementDetailDialog({
  open,
  onOpenChange,
  movementId,
  movementDetail,
  isLoading,
  renderTypeBadge,
}: MovementDetailDialogProps) {
  const outDetail = movementDetail?.details?.find((d) => d.type === "OUT");
  const inDetail = movementDetail?.details?.find((d) => d.type === "IN");
  const isConversionOrTransfer =
    movementDetail?.type === "conversion" ||
    movementDetail?.type === "transfer" ||
    (!!outDetail && !!inDetail && movementDetail?.type !== "adjustment");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl p-6">
        <DialogHeader className="pb-3 border-b border-border/50">
          <DialogTitle className="text-lg font-bold text-petroleo flex items-center gap-2">
            <FileText className="h-5 w-5 text-petroleo" />
            Detalle del Movimiento #{movementId}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Información contable, cuentas de origen/destino y asientos registrados
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-10 gap-2 text-muted-foreground">
            <Loader2 className="h-7 w-7 animate-spin text-petroleo" />
            <span className="text-xs">Cargando datos extendidos del movimiento...</span>
          </div>
        ) : movementDetail ? (
          <div className="space-y-4 pt-2">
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
                <span className="font-mono font-semibold text-foreground">
                  {movementDetail.reference || "N/A"}
                </span>
              </div>
            </div>

            {/* Banner destacado para Conversión o Transferencia */}
            {isConversionOrTransfer && outDetail && inDetail && (
              <div className="p-4 rounded-xl bg-gradient-to-r from-purple-500/10 via-background to-emerald-500/10 border border-purple-200/60 dark:border-purple-800/50 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                    <RefreshCw className="h-4 w-4" /> Resumen de la Conversión / Transferencia
                  </span>
                  {outDetail.exchange_rate && (
                    <Badge variant="outline" className="bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-300 font-mono text-[11px]">
                      Tasa: 1 {getAccountCurrencyCode(outDetail.account)} = {Number(outDetail.exchange_rate).toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} {getAccountCurrencyCode(inDetail.account)}
                    </Badge>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3 rounded-lg bg-rose-500/5 border border-rose-200 dark:border-rose-900/40 space-y-1">
                    <span className="text-[11px] font-semibold text-rose-700 dark:text-rose-400 block">
                      Cuenta Origen (Debitado):
                    </span>
                    <p className="text-sm font-bold text-foreground truncate">
                      {outDetail.account?.name || `Cuenta #${outDetail.account_id}`}
                    </p>
                    <span className="text-base font-extrabold text-rose-600 dark:text-rose-400 font-mono block">
                      -{Number(outDetail.amount).toLocaleString("es-VE", { minimumFractionDigits: 2 })} {getAccountCurrencyCode(outDetail.account)}
                    </span>
                  </div>

                  <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-200 dark:border-emerald-900/40 space-y-1 sm:text-right">
                    <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 block">
                      Cuenta Destino (Acreditado):
                    </span>
                    <p className="text-sm font-bold text-foreground truncate">
                      {inDetail.account?.name || `Cuenta #${inDetail.account_id}`}
                    </p>
                    <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 font-mono block">
                      +{Number(inDetail.amount).toLocaleString("es-VE", { minimumFractionDigits: 2 })} {getAccountCurrencyCode(inDetail.account)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Banner destacado para Ajuste de Cuenta */}
            {movementDetail.type === "adjustment" && (outDetail || inDetail) && (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-300 dark:border-amber-800/60 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                  <SlidersHorizontal className="h-4 w-4" /> Detalle del Ajuste Contable
                </span>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <div className="space-y-0.5">
                    <span className="text-[11px] text-muted-foreground">Cuenta Afectada:</span>
                    <p className="text-sm font-bold text-foreground">
                      {(outDetail || inDetail)?.account?.name || `Cuenta #${(outDetail || inDetail)?.account_id}`}
                    </p>
                  </div>
                  <div className="space-y-0.5 sm:text-right">
                    <span className="text-[11px] text-muted-foreground">Impacto del Ajuste:</span>
                    <p className={`text-base font-extrabold font-mono ${outDetail ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                      {outDetail
                        ? `-${Number(outDetail.amount).toLocaleString("es-VE", { minimumFractionDigits: 2 })} ${getAccountCurrencyCode(outDetail.account)} (Resta/Salida)`
                        : `+${Number(inDetail?.amount).toLocaleString("es-VE", { minimumFractionDigits: 2 })} ${getAccountCurrencyCode(inDetail?.account)} (Suma/Entrada)`}
                    </p>
                  </div>
                </div>
              </div>
            )}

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
                    <span className="text-muted-foreground block text-[11px]">Comisión Total:</span>
                    <span className="font-bold text-rose-600 font-mono">
                      {Number(movementDetail.fee_amount).toLocaleString("es-VE", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
                {Number(movementDetail.tax_amount || 0) > 0 && (
                  <div>
                    <span className="text-muted-foreground block text-[11px]">Impuesto Total (IGTF):</span>
                    <span className="font-bold text-amber-600 font-mono">
                      {Number(movementDetail.tax_amount).toLocaleString("es-VE", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Asientos Contables / Detalles IN - OUT */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-petroleo" /> Asientos Contables Individuales
              </span>

              <div className="divide-y divide-border/50 border border-border/60 rounded-xl overflow-hidden text-xs bg-background">
                {movementDetail.details && movementDetail.details.length > 0 ? (
                  movementDetail.details.map((detail) => (
                    <div key={detail.id} className="p-3 flex items-center justify-between gap-3 hover:bg-muted/20">
                      <div className="space-y-0.5 min-w-0">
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
                          <span className="font-bold text-foreground truncate">
                            {detail.account?.name || `Cuenta #${detail.account_id}`}
                          </span>
                        </div>
                        {detail.account?.nro_account && (
                          <span className="text-[11px] text-muted-foreground block font-mono">
                            Nro: {detail.account.nro_account}
                          </span>
                        )}
                      </div>

                      <div className="text-right space-y-0.5 shrink-0">
                        <span className={`font-extrabold text-sm font-mono ${detail.type === "IN" ? "text-emerald-600" : "text-rose-600"}`}>
                          {detail.type === "IN" ? "+" : "-"}{Number(detail.amount).toLocaleString("es-VE", { minimumFractionDigits: 2 })} {getAccountCurrencyCode(detail.account)}
                        </span>
                        {detail.currency_amount && (
                          <span className="text-[11px] text-blue-600 dark:text-blue-400 block font-medium font-mono">
                            Monto Divisa: {Number(detail.currency_amount).toLocaleString("es-VE", { minimumFractionDigits: 2 })}
                          </span>
                        )}
                        {detail.exchange_rate && (
                          <span className="text-[11px] text-purple-600 dark:text-purple-400 block font-medium font-mono">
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
          <div className="py-6 text-center text-xs text-muted-foreground">
            No se pudieron cargar los datos del movimiento.
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
