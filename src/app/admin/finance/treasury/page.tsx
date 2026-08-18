"use client";

import * as React from "react";
import { Landmark, Plus, Loader2, RefreshCw } from "lucide-react";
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

import { getAccounts, getTreasuryStats, getMovements, getAccountCurrencyCode } from "@/shared/lib/api";
import { handleActionError } from "@/shared/lib/forms";
import type {
  ApiAccount,
  ApiMovement,
  ApiTreasuryTotals,
  ApiAccountStatsDetail,
} from "@/shared/lib/api";

export default function AdminTreasuryPage() {
  const [accounts, setAccounts] = React.useState<TreasuryAccount[]>([]);
  const [movements, setMovements] = React.useState<TreasuryMovement[]>([]);
  const [apiTotals, setApiTotals] = React.useState<ApiTreasuryTotals | undefined>(undefined);
  const [registeredCount, setRegisteredCount] = React.useState<number | undefined>(undefined);
  const [loading, setLoading] = React.useState(true);
  const [refreshKey, setRefreshKey] = React.useState(0);

  React.useEffect(() => {
    let isCancelled = false;

    async function loadTreasuryData() {
      let loadError: unknown = null;
      try {
        const [statsRes, accRes, movRes] = await Promise.all([
          getTreasuryStats().catch((err) => { loadError = err; return null; }),
          getAccounts().catch((err) => { loadError = err; return null; }),
          getMovements().catch((err) => { loadError = err; return null; }),
        ]);

        if (isCancelled) return;

        // 1. Mapear estadísticas del nuevo endpoint /api/v1/treasury/stats si está disponible
        if (statsRes && statsRes.data) {
          setApiTotals(statsRes.data.totals);
          setRegisteredCount(statsRes.data.accounts_registered_count);

          if (statsRes.data.accounts && statsRes.data.accounts.length > 0) {
            const mappedAccounts: TreasuryAccount[] = statsRes.data.accounts.map((acc: ApiAccountStatsDetail) => ({
              id: String(acc.id),
              name: acc.name,
              type: acc.type,
              bankName: acc.bank_name,
              typeLabel: acc.type === "banco" ? `BANCO ${acc.bank_name ? `· ${acc.bank_name}` : ""}` : acc.type.toUpperCase(),
              currency: getAccountCurrencyCode(acc),
              balance: Number(acc.balance || 0),
              status: acc.status || "Activa",
              isReconciled: acc.is_reconciled,
              reconciledStatus: acc.is_reconciled ? "reconciled" : "unreconciled",
            }));
            setAccounts(mappedAccounts);
          }
        } else if (accRes && accRes.data && accRes.data.length > 0) {
          // Fallback a /api/v1/accounts
          const mappedAccounts: TreasuryAccount[] = accRes.data.map((acc: ApiAccount) => ({
            id: String(acc.id),
            name: acc.name,
            typeLabel: acc.type === "banco" ? `BANCO ${acc.bank ? `· ${acc.bank}` : ""}` : "CAJA / WALLET",
            currency: getAccountCurrencyCode(acc),
            balance: Number(acc.balance || 0),
            status: "Activa",
            reconciledStatus: "reconciled",
            isReconciled: true,
          }));
          setAccounts(mappedAccounts);
        } else {
          setAccounts(INITIAL_TREASURY_ACCOUNTS);
        }

        // 2. Mapear movimientos
        if (movRes && movRes.data && movRes.data.length > 0) {
          const mappedMovements: TreasuryMovement[] = movRes.data.map((mov: ApiMovement) => {
            let uiType: "abono" | "conversion" | "transferencia" | "gasto" | "ajuste" = "abono";
            if (mov.type === "fee") uiType = "gasto";
            else if (mov.type === "transfer") uiType = "transferencia";
            else if (mov.type === "conversion") uiType = "conversion";
            else if (mov.type === "adjustment") uiType = "ajuste";
            else if (mov.type === "platform_reception") uiType = "abono";

            const details = mov.details || [];
            const outLine = details.find((d) => d.type === "OUT");
            const inLine = details.find((d) => d.type === "IN");
            const firstLine = details[0];

            const opAmount = Number(
              mov.amount ?? outLine?.amount ?? inLine?.amount ?? firstLine?.amount ?? mov.fee_amount ?? 0
            );
            const creditedAmount = inLine ? Number(inLine.amount) : undefined;
            const primaryAccountName = mov.account_name || outLine?.account?.name || inLine?.account?.name || undefined;

            const opCurrency =
              (outLine?.account ? getAccountCurrencyCode(outLine.account) : null) ||
              (inLine?.account && uiType === "abono" ? getAccountCurrencyCode(inLine.account) : null) ||
              mov.currency_code ||
              mov.currency ||
              (firstLine?.account ? getAccountCurrencyCode(firstLine.account) : null) ||
              "VES";

            const crCurrency = inLine?.account
              ? getAccountCurrencyCode(inLine.account)
              : uiType === "conversion" || uiType === "transferencia"
              ? mov.currency_code || mov.currency
              : undefined;

            return {
              id: mov.id,
              type: uiType,
              backendType: mov.type,
              effectiveDate: mov.effective_at
                ? new Date(mov.effective_at.replace(" ", "T")).toLocaleString("es-VE", {
                    dateStyle: "short",
                    timeStyle: "short",
                  })
                : "Sin fecha",
              sourceAccountId: outLine?.account_id,
              sourceAccountName: outLine?.account?.name || mov.source_account || (uiType === "gasto" ? primaryAccountName : undefined),
              destinationAccountId: inLine?.account_id,
              destinationAccountName: inLine?.account?.name || mov.destination_account || (uiType === "abono" ? primaryAccountName : undefined),
              accountName: primaryAccountName,
              operationAmount: opAmount,
              operationCurrency: opCurrency,
              creditedAmount: creditedAmount,
              creditedCurrency: crCurrency,
              implicitRate: outLine?.exchange_rate ? Number(outLine.exchange_rate) : undefined,
              fee: mov.fee_amount ? Number(mov.fee_amount) : undefined,
              tax: mov.tax_amount ? Number(mov.tax_amount) : undefined,
              concept: mov.description || undefined,
              reference: mov.reference || undefined,
              movableType: mov.movable_type || undefined,
              movableId: mov.movable_id || undefined,
              movable: mov.movable || undefined,
              createdAt: mov.created_at || undefined,
            };
          });
          setMovements(mappedMovements);
        } else {
          setMovements(INITIAL_TREASURY_MOVEMENTS);
        }

        if (!isCancelled && loadError) {
          handleActionError(loadError, "No se pudieron cargar todos los datos de tesorería. Mostrando datos de ejemplo.");
        }
      } catch (err) {
        if (!isCancelled) {
          console.error("Error cargando tesorería:", err);
          setAccounts(INITIAL_TREASURY_ACCOUNTS);
          setMovements(INITIAL_TREASURY_MOVEMENTS);
          handleActionError(err, "No se pudieron cargar los datos de tesorería. Mostrando datos de ejemplo.");
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    loadTreasuryData();

    return () => {
      isCancelled = true;
    };
  }, [refreshKey]);

  function handleManualRefresh() {
    setLoading(true);
    setRefreshKey((k) => k + 1);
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

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={handleManualRefresh}
            disabled={loading}
            className="h-10 text-xs px-3 rounded-lg shrink-0"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </Button>

          <Button
            asChild
            className="flex-1 sm:flex-initial bg-petroleo hover:bg-petroleo/90 text-white font-medium text-xs sm:text-sm h-10 px-4 shadow-xs justify-center"
          >
            <Link href="/admin/finance/treasury/new">
              <Plus className="mr-1.5 h-4 w-4" />
              Nuevo Movimiento
            </Link>
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-petroleo" />
          <p className="text-xs font-medium">Sincronizando cuentas y movimientos con el backend...</p>
        </div>
      ) : (
        <>
          {/* Resumen por Moneda (alimentado desde apiTotals o cuentas) */}
          <TreasuryStatsSummary accounts={accounts} apiTotals={apiTotals} />

          {/* Grid de Saldos por Cuenta */}
          <TreasuryAccountCards accounts={accounts} accountsRegisteredCount={registeredCount} />

          {/* Tabla/Lista de Movimientos Recientes */}
          <TreasuryMovementsTable movements={movements} />
        </>
      )}
    </div>
  );
}
