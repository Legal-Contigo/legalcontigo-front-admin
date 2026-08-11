"use client";

import * as React from "react";
import { Landmark, Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import {
  TreasuryStatsSummary,
  TreasuryAccountCards,
  TreasuryMovementsTable,
  CreateMovementDialog,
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
  const [accounts, setAccounts] = React.useState<TreasuryAccount[]>(INITIAL_TREASURY_ACCOUNTS);
  const [movements, setMovements] = React.useState<TreasuryMovement[]>(INITIAL_TREASURY_MOVEMENTS);
  const [createOpen, setCreateOpen] = React.useState(false);

  function handleCreateMovement(newMov: Omit<TreasuryMovement, "id">) {
    const created: TreasuryMovement = {
      ...newMov,
      id: `mov_${Date.now()}`,
    };

    // Actualizar lista de movimientos (al inicio)
    setMovements((prev) => [created, ...prev]);

    // Actualizar saldos de cuentas dinámicamente
    setAccounts((prevAccounts) =>
      prevAccounts.map((acc) => {
        let updatedBalance = acc.balance;

        // Si la cuenta es origen, debitar
        if (acc.id === created.sourceAccountId) {
          updatedBalance -= created.operationAmount;
        }

        // Si la cuenta es destino, acreditar
        if (acc.id === created.destinationAccountId) {
          const addAmount = created.creditedAmount ?? created.operationAmount;
          updatedBalance += addAmount;
        }

        return {
          ...acc,
          balance: Math.max(0, Number(updatedBalance.toFixed(2))),
        };
      })
    );

    toast.success("Movimiento registrado exitosamente");
  }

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
          onClick={() => setCreateOpen(true)}
          className="bg-petroleo hover:bg-petroleo/90 text-white font-medium text-xs sm:text-sm h-10 px-4 shadow-xs"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Nuevo Movimiento
        </Button>
      </div>

      {/* Resumen por Moneda */}
      <TreasuryStatsSummary accounts={accounts} />

      {/* Grid de Saldos por Cuenta */}
      <TreasuryAccountCards accounts={accounts} />

      {/* Tabla/Lista de Movimientos Recientes */}
      <TreasuryMovementsTable movements={movements} />

      {/* Modal de Alta Rápida de Movimiento */}
      <CreateMovementDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        accounts={accounts}
        onSubmit={handleCreateMovement}
      />
    </div>
  );
}
