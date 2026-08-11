"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowDownLeft,
  ArrowRightLeft,
  ArrowUpRight,
  RefreshCw,
  Calculator,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";

import { INITIAL_TREASURY_ACCOUNTS } from "../lib/mock-data";
import type { TreasuryAccount, TreasuryMovementType } from "../types";

export function CreateTreasuryMovementPage() {
  const router = useRouter();
  const accounts: TreasuryAccount[] = INITIAL_TREASURY_ACCOUNTS;

  const [type, setType] = React.useState<TreasuryMovementType>("conversion");
  const [sourceAccountId, setSourceAccountId] = React.useState<string>("acc_binance");
  const [destinationAccountId, setDestinationAccountId] = React.useState<string>("acc_bdv");
  const [operationAmount, setOperationAmount] = React.useState<string>("");
  const [creditedAmount, setCreditedAmount] = React.useState<string>("");
  const [referenceRate, setReferenceRate] = React.useState<string>("");
  const [fee, setFee] = React.useState<string>("");
  const [tax, setTax] = React.useState<string>("");
  const [concept, setConcept] = React.useState<string>("");
  const [reference, setReference] = React.useState<string>("");
  const [effectiveDate, setEffectiveDate] = React.useState<string>(() => {
    return new Date().toLocaleDateString("es-VE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  });

  const sourceAccount = accounts.find((a) => a.id === sourceAccountId) || accounts[0];
  const destinationAccount = accounts.find((a) => a.id === destinationAccountId) || accounts[1];

  // Cálculo de tasa implícita en tiempo real
  const implicitRate = React.useMemo(() => {
    const op = parseFloat(operationAmount);
    const cr = parseFloat(creditedAmount);
    if (op > 0 && cr > 0) {
      return cr / op;
    }
    return null;
  }, [operationAmount, creditedAmount]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    toast.success("Movimiento de tesorería registrado correctamente");
    router.push("/admin/finance/treasury");
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Botón Volver y Encabezado */}
      <div className="space-y-2">
        <Link
          href="/admin/finance/treasury"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground hover:text-petroleo transition-colors font-medium"
        >
          <ArrowLeft className="h-4 w-4" /> Movimientos
        </Link>

        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-petroleo">
            Registrar movimiento
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            El movimiento queda confirmado al guardarse y afectará los saldos de las cuentas.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Bloque 1: Tipo y Fecha */}
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="p-4 sm:p-6 pb-2">
            <CardTitle className="text-base sm:text-lg font-bold text-foreground">
              1. Tipo y fecha
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-2 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-foreground">
                  Tipo de movimiento
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: "abono", label: "Abono", icon: ArrowDownLeft, desc: "Ingreso de fondos" },
                      { id: "conversion", label: "Conversión", icon: RefreshCw, desc: "Cambio de moneda" },
                      { id: "transferencia", label: "Transferencia", icon: ArrowRightLeft, desc: "Entre cuentas" },
                      { id: "gasto", label: "Gasto", icon: ArrowUpRight, desc: "Egreso operativo" },
                    ] as const
                  ).map(({ id, label, icon: Icon }) => (
                    <button
                      type="button"
                      key={id}
                      onClick={() => setType(id)}
                      className={`flex items-center gap-2.5 p-3 rounded-lg border text-left transition-all ${
                        type === id
                          ? "border-petroleo bg-petroleo/10 text-petroleo ring-1 ring-petroleo font-semibold"
                          : "border-border/60 bg-card text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="text-xs font-medium">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="effectiveDate" className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" /> Fecha y hora efectiva
                </Label>
                <Input
                  id="effectiveDate"
                  value={effectiveDate}
                  onChange={(e) => setEffectiveDate(e.target.value)}
                  className="text-xs sm:text-sm h-10"
                  placeholder="28/07/2026 06:02 p. m."
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bloque 2: Formulario según Tipo de Movimiento */}
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="p-4 sm:p-6 pb-2">
            <CardTitle className="text-base sm:text-lg font-bold text-foreground">
              2. {type === "conversion" ? "Conversión entre monedas" : type === "transferencia" ? "Transferencia entre cuentas" : type === "abono" ? "Abono a cuenta" : "Gasto o egreso"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-2 space-y-5">
            {/* Selección de Cuentas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {type !== "abono" && (
                <div className="space-y-1.5">
                  <Label htmlFor="sourceAccount" className="text-xs font-medium">
                    Cuenta origen
                  </Label>
                  <select
                    id="sourceAccount"
                    value={sourceAccountId}
                    onChange={(e) => setSourceAccountId(e.target.value)}
                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-xs sm:text-sm focus:ring-1 focus:ring-petroleo"
                  >
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} ({acc.currency}) — Saldo: {acc.balance.toLocaleString("es-VE")}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {type !== "gasto" && (
                <div className="space-y-1.5">
                  <Label htmlFor="destAccount" className="text-xs font-medium">
                    Cuenta destino
                  </Label>
                  <select
                    id="destAccount"
                    value={destinationAccountId}
                    onChange={(e) => setDestinationAccountId(e.target.value)}
                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-xs sm:text-sm focus:ring-1 focus:ring-petroleo"
                  >
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} ({acc.currency})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Montos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="operationAmount" className="text-xs font-medium">
                  Monto de la operación {sourceAccount ? `(${sourceAccount.currency})` : ""}
                </Label>
                <Input
                  id="operationAmount"
                  type="number"
                  step="any"
                  required
                  placeholder="Ej: 5"
                  value={operationAmount}
                  onChange={(e) => setOperationAmount(e.target.value)}
                  className="text-sm font-semibold h-11"
                />
              </div>

              {type === "conversion" && (
                <div className="space-y-1.5">
                  <Label htmlFor="creditedAmount" className="text-xs font-medium">
                    Monto acreditado {destinationAccount ? `(${destinationAccount.currency})` : ""}
                  </Label>
                  <Input
                    id="creditedAmount"
                    type="number"
                    step="any"
                    required
                    placeholder="Ej: 4000"
                    value={creditedAmount}
                    onChange={(e) => setCreditedAmount(e.target.value)}
                    className="text-sm font-semibold h-11"
                  />
                </div>
              )}
            </div>

            {/* Tasa Implícita para Conversión */}
            {type === "conversion" && (
              <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-purple-800 dark:text-purple-300 flex items-center gap-1.5">
                    <Calculator className="h-4 w-4 text-purple-600" /> Tasa de cambio implícita de la operación
                  </span>
                  {implicitRate !== null && (
                    <span className="text-xs font-mono font-bold text-purple-700 dark:text-purple-300">
                      1 {sourceAccount?.currency} = {implicitRate.toLocaleString("es-VE", { maximumFractionDigits: 2 })} {destinationAccount?.currency}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-purple-700/80 dark:text-purple-300/80">
                  {implicitRate !== null
                    ? `Al debitar ${operationAmount} ${sourceAccount?.currency} y acreditar ${creditedAmount} ${destinationAccount?.currency}, la tasa resultante es de ${implicitRate.toLocaleString("es-VE")} ${destinationAccount?.currency} por cada ${sourceAccount?.currency}.`
                    : "Ingresa el monto gastado y el monto acreditado para calcular la tasa de cambio en tiempo real."}
                </p>
              </div>
            )}

            {/* Referencia y observaciones */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="concept" className="text-xs font-medium">
                  Concepto o descripción
                </Label>
                <Input
                  id="concept"
                  placeholder="Ej: Cambio Binance a Banco de Venezuela"
                  value={concept}
                  onChange={(e) => setConcept(e.target.value)}
                  className="text-xs sm:text-sm h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reference" className="text-xs font-medium">
                  Nro. de Referencia / Comprobante (Opcional)
                </Label>
                <Input
                  id="reference"
                  placeholder="Ej: P2P-984210"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  className="text-xs sm:text-sm h-10"
                />
              </div>
            </div>

            {/* Comisiones y Tasa de referencia opcional */}
            {type === "conversion" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-border/40">
                <div className="space-y-1">
                  <Label htmlFor="refRate" className="text-xs text-muted-foreground">Tasa referencia opcional</Label>
                  <Input id="refRate" type="number" step="any" placeholder="Ej: 800" value={referenceRate} onChange={(e) => setReferenceRate(e.target.value)} className="h-9 text-xs" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="fee" className="text-xs text-muted-foreground">Comisión bancaria</Label>
                  <Input id="fee" type="number" step="any" placeholder="0.00" value={fee} onChange={(e) => setFee(e.target.value)} className="h-9 text-xs" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="tax" className="text-xs text-muted-foreground">Impuesto bancario (IGTF)</Label>
                  <Input id="tax" type="number" step="any" placeholder="0.00" value={tax} onChange={(e) => setTax(e.target.value)} className="h-9 text-xs" />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Botones de Acción */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/admin/finance/treasury")}
            className="h-10 text-xs sm:text-sm px-5"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            className="bg-petroleo hover:bg-petroleo/90 text-white h-10 text-xs sm:text-sm px-6 font-medium shadow-xs"
          >
            <CheckCircle2 className="mr-1.5 h-4 w-4" />
            Guardar movimiento
          </Button>
        </div>
      </form>
    </div>
  );
}
