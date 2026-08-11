"use client";

import * as React from "react";
import {
  ArrowDownLeft,
  ArrowRightLeft,
  ArrowUpRight,
  RefreshCw,
  Calculator,
  Calendar as CalendarIcon,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { DatePicker } from "@/shared/components/ui/date-picker";

import type { TreasuryAccount, TreasuryMovement, TreasuryMovementType } from "../types";

interface CreateMovementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accounts: TreasuryAccount[];
  onSubmit: (movement: Omit<TreasuryMovement, "id">) => void;
}

export function CreateMovementDialog({
  open,
  onOpenChange,
  accounts,
  onSubmit,
}: CreateMovementDialogProps) {
  const [type, setType] = React.useState<TreasuryMovementType>("conversion");
  const [sourceAccountId, setSourceAccountId] = React.useState<string>("");
  const [destinationAccountId, setDestinationAccountId] = React.useState<string>("");
  const [operationAmount, setOperationAmount] = React.useState<string>("");
  const [creditedAmount, setCreditedAmount] = React.useState<string>("");
  const [referenceRate, setReferenceRate] = React.useState<string>("");
  const [fee, setFee] = React.useState<string>("");
  const [tax, setTax] = React.useState<string>("");
  const [concept, setConcept] = React.useState<string>("");
  const [reference, setReference] = React.useState<string>("");
  const [effectiveDate, setEffectiveDate] = React.useState<Date | undefined>(() => new Date());

  // Valores por defecto derivados
  const defaultSourceId = React.useMemo(() => {
    if (accounts.length === 0) return "";
    return accounts.find((a) => a.id === "acc_binance")?.id || accounts[0]?.id || "";
  }, [accounts]);

  const defaultDestId = React.useMemo(() => {
    if (accounts.length === 0) return "";
    return accounts.find((a) => a.id === "acc_bdv")?.id || accounts[1]?.id || accounts[0]?.id || "";
  }, [accounts]);

  const activeSourceId = sourceAccountId || defaultSourceId;
  const activeDestId = destinationAccountId || defaultDestId;

  const sourceAccount = accounts.find((a) => a.id === activeSourceId);
  const destinationAccount = accounts.find((a) => a.id === activeDestId);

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
    const opVal = parseFloat(operationAmount) || 0;
    const crVal = parseFloat(creditedAmount) || opVal;

    const newMov: Omit<TreasuryMovement, "id"> = {
      type,
      effectiveDate: effectiveDate ? effectiveDate.toLocaleString("es-VE") : new Date().toLocaleString("es-VE"),
      sourceAccountId: type !== "abono" ? activeSourceId : undefined,
      sourceAccountName: type !== "abono" ? sourceAccount?.name : undefined,
      destinationAccountId: type !== "gasto" ? activeDestId : undefined,
      destinationAccountName: type !== "gasto" ? destinationAccount?.name : undefined,
      operationAmount: opVal,
      operationCurrency: sourceAccount?.currency || destinationAccount?.currency || "USD",
      creditedAmount: type === "conversion" || type === "transferencia" ? crVal : undefined,
      creditedCurrency: destinationAccount?.currency || "USD",
      implicitRate: implicitRate || undefined,
      referenceRate: referenceRate ? parseFloat(referenceRate) : undefined,
      fee: fee ? parseFloat(fee) : 0,
      tax: tax ? parseFloat(tax) : 0,
      feeChargingMethod: fee || tax ? "adicionales" : "sin_cargos",
      concept: concept || `${type.toUpperCase()} de tesorería`,
      reference: reference || undefined,
    };

    onSubmit(newMov);
    onOpenChange(false);

    // Reset simple
    setOperationAmount("");
    setCreditedAmount("");
    setConcept("");
    setReference("");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md sm:max-w-lg max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader className="space-y-1">
          <DialogTitle className="text-lg sm:text-xl font-bold text-petroleo">
            Registrar Movimiento
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
            Formulario ágil y simplificado para registro rápido desde cualquier dispositivo.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Selector de Tipo de Movimiento */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground">
              1. Tipo de movimiento
            </Label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-muted/60 rounded-lg">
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
                  className={`flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-2 rounded-md text-xs font-medium transition-all ${
                    type === id
                      ? "bg-petroleo text-white shadow-xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-background/80"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Fecha y hora con DatePicker de shadcn */}
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground flex items-center gap-1">
              <CalendarIcon className="h-3 w-3 text-petroleo" /> Fecha efectiva
            </Label>
            <DatePicker
              value={effectiveDate}
              onChange={setEffectiveDate}
              placeholder="Seleccionar fecha"
              className="h-9 text-xs"
            />
          </div>

          {/* Selección de Cuentas con Select de shadcn */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {type !== "abono" && (
              <div className="space-y-1">
                <Label className="text-xs font-medium">Cuenta origen</Label>
                <Select value={activeSourceId} onValueChange={setSourceAccountId}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="Seleccionar origen" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map((acc) => (
                      <SelectItem key={acc.id} value={acc.id}>
                        {acc.name} ({acc.currency})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {type !== "gasto" && (
              <div className="space-y-1">
                <Label className="text-xs font-medium">Cuenta destino</Label>
                <Select value={activeDestId} onValueChange={setDestinationAccountId}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="Seleccionar destino" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map((acc) => (
                      <SelectItem key={acc.id} value={acc.id}>
                        {acc.name} ({acc.currency})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {/* Montos */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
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
                className="text-sm font-semibold h-10"
              />
            </div>

            {type === "conversion" && (
              <div className="space-y-1">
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
                  className="text-sm font-semibold h-10"
                />
              </div>
            )}
          </div>

          {/* Banner de Tasa Implícita para Conversión */}
          {type === "conversion" && implicitRate !== null && (
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-md bg-purple-500/10 border border-purple-500/20 text-xs text-purple-700 dark:text-purple-300">
              <span className="flex items-center gap-1 font-medium">
                <Calculator className="h-3.5 w-3.5" /> Tasa implícita de cambio:
              </span>
              <strong className="font-mono text-sm">
                1 {sourceAccount?.currency} = {implicitRate.toLocaleString("es-VE", { maximumFractionDigits: 2 })} {destinationAccount?.currency}
              </strong>
            </div>
          )}

          {/* Detalles adicionales opcionales */}
          <div className="space-y-2 pt-1 border-t border-border/40">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="concept" className="text-xs text-muted-foreground">
                  Concepto / Descripción
                </Label>
                <Input
                  id="concept"
                  placeholder="Ej: Cambio P2P o Pago de honorarios"
                  value={concept}
                  onChange={(e) => setConcept(e.target.value)}
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="reference" className="text-xs text-muted-foreground">
                  Nro. de Referencia (Opcional)
                </Label>
                <Input
                  id="reference"
                  placeholder="Ej: TRF-994102"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  className="text-xs h-9"
                />
              </div>
            </div>

            {type === "conversion" && (
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <Label htmlFor="refRate" className="text-[11px] text-muted-foreground">Tasa Ref. (opc)</Label>
                  <Input id="refRate" type="number" step="any" placeholder="Ej: 800" value={referenceRate} onChange={(e) => setReferenceRate(e.target.value)} className="h-8 text-xs" />
                </div>
                <div>
                  <Label htmlFor="fee" className="text-[11px] text-muted-foreground">Comisión</Label>
                  <Input id="fee" type="number" step="any" placeholder="0.00" value={fee} onChange={(e) => setFee(e.target.value)} className="h-8 text-xs" />
                </div>
                <div>
                  <Label htmlFor="tax" className="text-[11px] text-muted-foreground">Impuesto</Label>
                  <Input id="tax" type="number" step="any" placeholder="0.00" value={tax} onChange={(e) => setTax(e.target.value)} className="h-8 text-xs" />
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="text-xs h-9"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="bg-petroleo hover:bg-petroleo/90 text-white text-xs h-9"
            >
              Confirmar y Registrar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
