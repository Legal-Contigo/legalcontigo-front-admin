"use client";

import * as React from "react";
import { Landmark, Plus } from "lucide-react";

import Link from "next/link";
import { Button } from "@/shared/components/ui/button";
import {
  TreasuryStatsSummary,
  TreasuryAccountCards,
  TreasuryMovementsTable,
} from "@/features/admin/finance/treasury/components";
import {
  INITIAL_TREASURY_ACCOUNTS,
  INITIAL_TREASURY_MOVEMENTS,
} from "@/features/admin/finance/treasury/lib/mock-data";
import type {
  TreasuryAccount,
  TreasuryMovement,
} from "@/features/admin/finance/treasury/types";

export default function AdminTreasuryPage() {
  const [accounts] = React.useState<TreasuryAccount[]>(INITIAL_TREASURY_ACCOUNTS);
  const [movements] = React.useState<TreasuryMovement[]>(INITIAL_TREASURY_MOVEMENTS);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header Principal */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-petroleo/10 text-petroleo">
            <Landmark className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
              Tesorería
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Control de saldos por cuenta y registro ágil de movimientos
            </p>
          </div>
        </div>

        <Button
          asChild
          className="bg-petroleo hover:bg-petroleo/90 text-white font-medium text-xs sm:text-sm h-10 px-4 shadow-xs"
        >
          <Link href="/admin/finance/treasury/new">
            <Plus className="mr-1.5 h-4 w-4" />
            Nuevo Movimiento
          </Link>
        </Button>
      </div>

      {/* Resumen por Moneda */}
      <TreasuryStatsSummary accounts={accounts} />

      {/* Grid de Saldos por Cuenta */}
      <TreasuryAccountCards accounts={accounts} />

      {/* Tabla/Lista de Movimientos Recientes */}
      <TreasuryMovementsTable movements={movements} />
    </div>
  );
}
