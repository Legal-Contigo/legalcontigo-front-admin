"use client";

import * as React from "react";
import { Info, DollarSign, Coins, Banknote } from "lucide-react";
import { Card, CardContent } from "@/shared/components/ui/card";
import type { TreasuryAccount, TreasuryCurrency } from "../types";
import type { ApiTreasuryTotals } from "@/shared/lib/api";

interface TreasuryStatsSummaryProps {
  accounts: TreasuryAccount[];
  apiTotals?: ApiTreasuryTotals;
}

export function TreasuryStatsSummary({ accounts, apiTotals }: TreasuryStatsSummaryProps) {
  const totals = React.useMemo(() => {
    const summary: Record<string, { total: number; count: number }> = {
      USDT: {
        total: apiTotals?.usdt?.total_balance ?? 0,
        count: apiTotals?.usdt?.accounts_count ?? 0,
      },
      USD: {
        total: apiTotals?.usd?.total_balance ?? 0,
        count: apiTotals?.usd?.accounts_count ?? 0,
      },
      VES: {
        total: apiTotals?.ves?.total_balance ?? 0,
        count: apiTotals?.ves?.accounts_count ?? 0,
      },
    };

    if (!apiTotals) {
      accounts.forEach((acc) => {
        const curr = (acc.currency || "VES").toUpperCase();
        if (!summary[curr]) {
          summary[curr] = { total: 0, count: 0 };
        }
        summary[curr].total += Number(acc.balance || 0);
        summary[curr].count += 1;
      });
    }

    return summary;
  }, [accounts, apiTotals]);

  const currencyConfigs: Array<{
    currency: TreasuryCurrency;
    label: string;
    icon: React.ElementType;
    bgClass: string;
    textClass: string;
  }> = [
    {
      currency: "USDT",
      label: "Cripto / Stablecoins",
      icon: Coins,
      bgClass: "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400",
      textClass: "text-emerald-600 dark:text-emerald-400",
    },
    {
      currency: "USD",
      label: "Dólares Estadounidenses",
      icon: DollarSign,
      bgClass: "bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400",
      textClass: "text-blue-600 dark:text-blue-400",
    },
    {
      currency: "VES",
      label: "Bolívares Digitales",
      icon: Banknote,
      bgClass: "bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400",
      textClass: "text-amber-600 dark:text-amber-400",
    },
  ];

  return (
    <div className="space-y-3">
      {/* Banner de regla multimoneda */}
      <div className="flex items-center gap-2 rounded-lg border border-border/60 bg-muted/40 px-3 py-2 text-xs text-muted-foreground sm:text-sm">
        <Info className="h-4 w-4 shrink-0 text-petroleo" />
        <span>
          <strong>Regla de Tesorería:</strong> No se combinan monedas diferentes en un total ficticio. Los saldos se gestionan por cada divisa de forma independiente.
        </span>
      </div>

      {/* Tarjetas por divisa */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        {currencyConfigs.map(({ currency, label, icon: Icon, bgClass }) => {
          const data = totals[currency];
          return (
            <Card key={currency} className="border-border/60 shadow-xs">
              <CardContent className="p-3.5 sm:p-4 flex items-center justify-between gap-2 min-w-0">
                <div className="space-y-1 min-w-0 flex-1">
                  <p className="text-xs font-medium text-muted-foreground truncate">
                    Total {currency} ({label})
                  </p>
                  <p className="text-lg sm:text-2xl font-bold tracking-tight text-foreground truncate">
                    {data.total.toLocaleString("es-VE", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{" "}
                    <span className="text-xs font-semibold text-muted-foreground ml-0.5">{currency}</span>
                  </p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {data.count} {data.count === 1 ? "cuenta asociada" : "cuentas asociadas"}
                  </p>
                </div>
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${bgClass}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
