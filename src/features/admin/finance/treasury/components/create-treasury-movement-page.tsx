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
  Calendar as CalendarIcon,
  CheckCircle2,
  Landmark,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Card, CardContent } from "@/shared/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { DatePicker } from "@/shared/components/ui/date-picker";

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
  const [effectiveDate, setEffectiveDate] = React.useState<Date | undefined>(() => new Date());

  const sourceAccount = accounts.find((a) => a.id === sourceAccountId) || accounts[0];
  const destinationAccount = accounts.find((a) => a.id === destinationAccountId) || accounts[1];

  // Tasa implícita en tiempo real
  const implicitRate = React.useMemo(() => {
    const op = parseFloat(operationAmount);
    const cr = parseFloat(creditedAmount);
    if (op > 0 && cr > 0) return cr / op;
    return null;
  }, [operationAmount, creditedAmount]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    toast.success("Movimiento de tesorería registrado exitosamente");
    router.push("/admin/finance/treasury");
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Botón Volver */}
      <div>
        <Link
          href="/admin/finance/treasury"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-petroleo transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Volver a Movimientos
        </Link>
      </div>

      {/* Tarjeta Principal Estilizada */}
      <Card className="border-border/60 shadow-md rounded-2xl overflow-hidden bg-card">
        {/* Cabecera con Acento Petróleo */}
        <div className="bg-petroleo/5 border-b border-border/50 p-5 sm:p-6 flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-petroleo text-white shadow-xs">
            <Landmark className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-petroleo">
              Registrar Movimiento
            </h1>
            <p className="text-xs text-muted-foreground">
              Completa los datos para reflejar el movimiento en las cuentas de tesorería.
            </p>
          </div>
        </div>

        <CardContent className="p-5 sm:p-6 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Sección 1: Selector de Tipo y Fecha */}
            <div className="space-y-3">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                1. Tipo de movimiento y fecha
              </Label>

              {/* Segmented Control táctil idéntico al Dialog */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 bg-muted/60 rounded-xl border border-border/40">
                {(
                  [
                    { id: "abono", label: "Abono", icon: ArrowDownLeft },
                    { id: "conversion", label: "Conversión", icon: RefreshCw },
                    { id: "transferencia", label: "Transferencia", icon: ArrowRightLeft },
                    { id: "gasto", label: "Gasto", icon: ArrowUpRight },
                  ] as const
                ).map(({ id, label, icon: Icon }) => (
                  <button
                    type="button"
                    key={id}
                    onClick={() => setType(id)}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-semibold transition-all ${
                      type === id
                        ? "bg-petroleo text-white shadow-sm scale-[1.02]"
                        : "text-muted-foreground hover:text-foreground hover:bg-background/80"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              <div className="pt-1">
                <Label className="text-xs font-medium text-foreground flex items-center gap-1.5 mb-1.5">
                  <CalendarIcon className="h-3.5 w-3.5 text-petroleo" /> Fecha y hora efectiva
                </Label>
                <DatePicker
                  value={effectiveDate}
                  onChange={setEffectiveDate}
                  placeholder="Seleccionar fecha"
                  className="h-10 text-xs sm:text-sm bg-background border-input rounded-lg"
                />
              </div>
            </div>

            {/* Sección 2: Cuentas y Montos */}
            <div className="space-y-4 pt-2 border-t border-border/40">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                2. {type === "conversion" ? "Conversión de divisa" : type === "transferencia" ? "Transferencia entre cuentas" : type === "abono" ? "Abono a cuenta" : "Registro de gasto"}
              </Label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {type !== "abono" && (
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Cuenta origen</Label>
                    <Select value={sourceAccountId} onValueChange={setSourceAccountId}>
                      <SelectTrigger className="h-10 text-xs sm:text-sm rounded-lg">
                        <SelectValue placeholder="Seleccionar origen" />
                      </SelectTrigger>
                      <SelectContent>
                        {accounts.map((acc) => (
                          <SelectItem key={acc.id} value={acc.id}>
                            {acc.name} ({acc.currency}) — Saldo: {acc.balance.toLocaleString("es-VE")}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {type !== "gasto" && (
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Cuenta destino</Label>
                    <Select value={destinationAccountId} onValueChange={setDestinationAccountId}>
                      <SelectTrigger className="h-10 text-xs sm:text-sm rounded-lg">
                        <SelectValue placeholder="Seleccionar destino" />
                      </SelectTrigger>
                      <SelectContent>
                        {accounts.map((acc) => (
                          <SelectItem key={acc.id} value={acc.id}>
                            {acc.name} ({acc.currency}) — Saldo: {acc.balance.toLocaleString("es-VE")}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              {/* Montos */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="operationAmount" className="text-xs font-medium">
                    Monto de operación {sourceAccount ? `(${sourceAccount.currency})` : ""}
                  </Label>
                  <Input
                    id="operationAmount"
                    type="number"
                    step="any"
                    required
                    placeholder="0.00"
                    value={operationAmount}
                    onChange={(e) => setOperationAmount(e.target.value)}
                    className="text-sm font-bold h-10 rounded-lg"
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
                      placeholder="0.00"
                      value={creditedAmount}
                      onChange={(e) => setCreditedAmount(e.target.value)}
                      className="text-sm font-bold h-10 rounded-lg"
                    />
                  </div>
                )}
              </div>

              {/* Card de Tasa Implícita en Conversión */}
              {type === "conversion" && (
                <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-purple-800 dark:text-purple-300 flex items-center gap-1.5">
                      <Calculator className="h-4 w-4 text-purple-600" /> Tasa implícita de cambio:
                    </span>
                    {implicitRate !== null && (
                      <span className="text-xs font-mono font-bold text-purple-700 dark:text-purple-300 bg-purple-500/15 px-2 py-0.5 rounded-md">
                        1 {sourceAccount?.currency} = {implicitRate.toLocaleString("es-VE", { maximumFractionDigits: 2 })} {destinationAccount?.currency}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-purple-700/80 dark:text-purple-300/80 leading-relaxed">
                    {implicitRate !== null
                      ? `Tasa calculada en tiempo real al debitar ${operationAmount} ${sourceAccount?.currency} y acreditar ${creditedAmount} ${destinationAccount?.currency}.`
                      : "Ingresa el monto gastado y el acreditado para ver la tasa de cambio en vivo."}
                  </p>
                </div>
              )}
            </div>

            {/* Sección 3: Detalles Adicionales */}
            <div className="space-y-3 pt-2 border-t border-border/40">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                3. Detalles de comprobante y cargos (Opcional)
              </Label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="concept" className="text-xs font-medium">Concepto / Descripción</Label>
                  <Input
                    id="concept"
                    placeholder="Ej: Cambio P2P Binance a Banco de Venezuela"
                    value={concept}
                    onChange={(e) => setConcept(e.target.value)}
                    className="text-xs sm:text-sm h-10 rounded-lg"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="reference" className="text-xs font-medium">Nro. de Referencia / Comprobante</Label>
                  <Input
                    id="reference"
                    placeholder="Ej: P2P-984210"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    className="text-xs sm:text-sm h-10 rounded-lg"
                  />
                </div>
              </div>

              {type === "conversion" && (
                <div className="grid grid-cols-3 gap-3 pt-1">
                  <div className="space-y-1">
                    <Label htmlFor="refRate" className="text-[11px] text-muted-foreground">Tasa Ref. (opc)</Label>
                    <Input id="refRate" type="number" step="any" placeholder="Ej: 800" value={referenceRate} onChange={(e) => setReferenceRate(e.target.value)} className="h-9 text-xs rounded-lg" />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="fee" className="text-[11px] text-muted-foreground">Comisión</Label>
                    <Input id="fee" type="number" step="any" placeholder="0.00" value={fee} onChange={(e) => setFee(e.target.value)} className="h-9 text-xs rounded-lg" />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="tax" className="text-[11px] text-muted-foreground">Impuesto (IGTF)</Label>
                    <Input id="tax" type="number" step="any" placeholder="0.00" value={tax} onChange={(e) => setTax(e.target.value)} className="h-9 text-xs rounded-lg" />
                  </div>
                </div>
              )}
            </div>

            {/* Botones de Acción */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/40">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/admin/finance/treasury")}
                className="h-10 text-xs sm:text-sm px-5 rounded-lg"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="bg-petroleo hover:bg-petroleo/90 text-white h-10 text-xs sm:text-sm px-6 font-semibold shadow-xs rounded-lg"
              >
                <CheckCircle2 className="mr-1.5 h-4 w-4" />
                Guardar Movimiento
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
