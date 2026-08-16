"use client";

import * as React from "react";
import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent } from "@/shared/components/ui/card";
import type { TreasuryAccount } from "../types";

interface TreasuryAccountCardsProps {
  accounts: TreasuryAccount[];
  accountsRegisteredCount?: number;
}

export function TreasuryAccountCards({ accounts, accountsRegisteredCount }: TreasuryAccountCardsProps) {
  const totalCount = accountsRegisteredCount ?? accounts.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
            Saldos por cuenta
          </h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            No se combinan monedas diferentes en un total ficticio.
          </p>
        </div>
        <Badge variant="outline" className="w-fit text-xs font-semibold border-petroleo/30 text-petroleo bg-petroleo/5">
          {totalCount} {totalCount === 1 ? "Cuenta Registrada" : "Cuentas Registradas"}
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {accounts.map((account) => {
          const isReconciled = account.isReconciled ?? account.reconciledStatus === "reconciled";
          const statusText = account.status || "Activa";

          return (
            <Card
              key={account.id}
              className="group relative overflow-hidden border-border/60 bg-card transition-all duration-200 hover:border-petroleo/40 hover:shadow-md"
            >
              <CardContent className="p-4 sm:p-5 flex flex-col justify-between h-full space-y-4">
                {/* Header de tarjeta: Etiqueta de tipo y Estado */}
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase truncate flex-1 min-w-0">
                    {account.bankName ? `${account.typeLabel} · ${account.bankName}` : account.typeLabel}
                  </span>
                  <Badge
                    variant="secondary"
                    className="bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 border-none text-[10px] px-2 py-0.5 font-medium shrink-0"
                  >
                    {statusText}
                  </Badge>
                </div>

                {/* Nombre de Cuenta */}
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-semibold text-foreground tracking-tight group-hover:text-petroleo transition-colors truncate">
                    {account.name}
                  </h3>
                </div>

                {/* Balance y Conciliación */}
                <div className="pt-2 border-t border-border/40 flex flex-col space-y-2 min-w-0">
                  <p className="text-xl sm:text-3xl font-extrabold text-foreground tracking-tight truncate">
                    {account.balance.toLocaleString("es-VE", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{" "}
                    <span className="text-sm font-bold text-muted-foreground">
                      {account.currency}
                    </span>
                  </p>

                  <div>
                    <Badge
                      variant="outline"
                      className={`text-[10px] font-medium border-border/50 rounded-md px-2 py-0.5 ${
                        isReconciled
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-300"
                          : "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-300"
                      }`}
                    >
                      {isReconciled ? "Conciliado" : "Sin conciliar"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
