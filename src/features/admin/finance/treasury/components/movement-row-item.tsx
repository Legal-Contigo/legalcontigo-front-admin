"use client";

import * as React from "react";
import { Eye } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import type { TreasuryMovement } from "../types";

interface MovementRowItemProps {
  mov: TreasuryMovement;
  renderTypeBadge: (type: string) => React.ReactNode;
  onOpenDetail: (id: string | number) => void;
}

export function MovementRowItem({
  mov,
  renderTypeBadge,
  onOpenDetail,
}: MovementRowItemProps) {
  const isConversion = mov.type === "conversion" || mov.backendType === "conversion";
  const isTransfer = mov.type === "transferencia" || mov.backendType === "transfer";

  return (
    <div className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-muted/30 transition-colors group">
      <div className="space-y-1.5 min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {renderTypeBadge(mov.type)}
          <span className="text-xs text-muted-foreground">{mov.effectiveDate}</span>
          {mov.reference && (
            <span className="text-[11px] font-mono bg-muted/60 text-muted-foreground px-1.5 py-0.5 rounded shrink-0">
              Ref: {mov.reference}
            </span>
          )}
          {mov.movableType && (
            <Badge
              variant="outline"
              className="text-[10px] bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-200"
            >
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
              <span>
                Origen: <strong className="text-foreground">{mov.sourceAccountName || "N/A"}</strong>
              </span>
              <span>➔</span>
              <span>
                Destino:{" "}
                <strong className="text-foreground">{mov.destinationAccountName || "N/A"}</strong>
              </span>
            </>
          ) : mov.type === "abono" || mov.backendType === "platform_reception" ? (
            <span>
              Cuenta Destino:{" "}
              <strong className="text-foreground">
                {mov.destinationAccountName || mov.accountName || "N/A"}
              </strong>
            </span>
          ) : mov.type === "gasto" || mov.backendType === "fee" ? (
            <span>
              Cuenta Origen:{" "}
              <strong className="text-foreground">
                {mov.sourceAccountName || mov.accountName || "N/A"}
              </strong>
            </span>
          ) : (
            <span>
              Cuenta:{" "}
              <strong className="text-foreground">
                {mov.accountName || mov.sourceAccountName || mov.destinationAccountName || "N/A"}
              </strong>
            </span>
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
                  -{mov.operationAmount.toLocaleString("es-VE", { minimumFractionDigits: 2 })}{" "}
                  {mov.operationCurrency}
                </span>
                <span className="text-muted-foreground font-normal">➔</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-mono">
                  +
                  {Number(mov.creditedAmount ?? mov.operationAmount).toLocaleString("es-VE", {
                    minimumFractionDigits: 2,
                  })}{" "}
                  {mov.creditedCurrency || mov.operationCurrency}
                </span>
              </div>
              {mov.implicitRate && (
                <p className="text-[11px] font-semibold text-purple-700 dark:text-purple-300 font-mono break-words">
                  Tasa: 1 {mov.operationCurrency} ={" "}
                  {Number(mov.implicitRate).toLocaleString("es-VE", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 4,
                  })}{" "}
                  {mov.creditedCurrency || ""}
                </p>
              )}
            </div>
          ) : isTransfer ? (
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center sm:justify-end gap-x-1.5 text-xs sm:text-base font-bold text-foreground">
                <span className="text-rose-600 dark:text-rose-400 font-mono">
                  -{mov.operationAmount.toLocaleString("es-VE", { minimumFractionDigits: 2 })}{" "}
                  {mov.operationCurrency}
                </span>
                {mov.creditedAmount && mov.creditedCurrency && (
                  <>
                    <span className="text-muted-foreground font-normal">➔</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-mono">
                      +{Number(mov.creditedAmount).toLocaleString("es-VE", { minimumFractionDigits: 2 })}{" "}
                      {mov.creditedCurrency}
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
                {mov.type === "abono" || mov.backendType === "platform_reception"
                  ? "+"
                  : mov.type === "gasto" || mov.backendType === "fee"
                  ? "-"
                  : ""}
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
          onClick={() => onOpenDetail(mov.id)}
          className="h-8 px-2.5 text-xs text-muted-foreground hover:text-petroleo hover:bg-petroleo/10"
          title="Ver detalle completo"
        >
          <Eye className="h-4 w-4" />
          <span className="sr-only sm:not-sr-only sm:ml-1.5">Detalle</span>
        </Button>
      </div>
    </div>
  );
}
