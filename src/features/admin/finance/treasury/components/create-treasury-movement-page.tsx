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
  Loader2,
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

import { getAccounts, getUsdtToday, createMovement } from "@/shared/lib/api";
import type { ApiAccount, CreateMovementPayloadApi } from "@/shared/lib/api";
import type { TreasuryMovementType } from "../types";

export function CreateTreasuryMovementPage() {
  const router = useRouter();

  const [accounts, setAccounts] = React.useState<ApiAccount[]>([]);
  const [usdtRate, setUsdtRate] = React.useState<number | null>(null);
  const [loadingAccounts, setLoadingAccounts] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const [type, setType] = React.useState<TreasuryMovementType>("conversion");
  const [sourceAccountId, setSourceAccountId] = React.useState<string>("");
  const [destinationAccountId, setDestinationAccountId] = React.useState<string>("");
  const [originPlatform, setOriginPlatform] = React.useState<string>("Binance P2P");
  const [operationAmount, setOperationAmount] = React.useState<string>("");
  const [creditedAmount, setCreditedAmount] = React.useState<string>("");
  const [fee, setFee] = React.useState<string>("");
  const [tax, setTax] = React.useState<string>("");
  const [concept, setConcept] = React.useState<string>("");
  const [reference, setReference] = React.useState<string>("");
  const [effectiveDate, setEffectiveDate] = React.useState<Date | undefined>(() => new Date());

  // Cargar cuentas reales y tasa USDT del backend
  React.useEffect(() => {
    async function loadAccounts() {
      try {
        setLoadingAccounts(true);
        const [res, usdtRes] = await Promise.all([
          getAccounts().catch(() => null),
          getUsdtToday().catch(() => null),
        ]);

        if (usdtRes?.data?.value) {
          setUsdtRate(Number(usdtRes.data.value));
        }

        if (res && res.data) {
          const list = res.data || [];
          setAccounts(list);
          if (list.length > 0) {
            setSourceAccountId(String(list[0].id));
            if (list.length > 1) {
              setDestinationAccountId(String(list[1].id));
            } else {
              setDestinationAccountId(String(list[0].id));
            }
          }
        }
      } catch (err) {
        console.error("Error al cargar cuentas de tesorería:", err);
        toast.error("No se pudieron cargar las cuentas de tesorería");
      } finally {
        setLoadingAccounts(false);
      }
    }
    loadAccounts();
  }, []);

  const getAccountCurrency = React.useCallback((acc?: ApiAccount | null): string => {
    if (!acc) return "VES";
    if (acc.currency_code) return acc.currency_code;
    if (typeof acc.currency === "string" && acc.currency.trim()) return acc.currency;
    if (acc.currency_id === 3) return "USDT";
    if (acc.currency_id === 2) return "USD";
    return "VES";
  }, []);

  const sourceAccount = accounts.find((a) => String(a.id) === sourceAccountId);
  const destinationAccount = accounts.find((a) => String(a.id) === destinationAccountId);

  const sourceCurrency = getAccountCurrency(sourceAccount);
  const destinationCurrency = getAccountCurrency(destinationAccount);

  // Tasa implícita en tiempo real para conversiones
  const implicitRate = React.useMemo(() => {
    const op = parseFloat(operationAmount);
    const cr = parseFloat(creditedAmount);
    if (op > 0 && cr > 0) return cr / op;
    return null;
  }, [operationAmount, creditedAmount]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;

    const effAt = effectiveDate
      ? effectiveDate.toISOString().slice(0, 19).replace("T", " ")
      : new Date().toISOString().slice(0, 19).replace("T", " ");

    let payload: CreateMovementPayloadApi;

    if (type === "abono") {
      if (!destinationAccountId) {
        toast.error("Selecciona una cuenta destino");
        return;
      }
      const amountVal = parseFloat(operationAmount);
      if (!amountVal || amountVal <= 0) {
        toast.error("Ingresa un monto válido");
        return;
      }
      payload = {
        type: "platform_reception",
        effective_at: effAt,
        destination_account_id: Number(destinationAccountId),
        received_amount: amountVal,
        origin_platform: originPlatform || "Plataforma",
        description: concept || `Abono recibido en ${destinationAccount?.name || "cuenta"}`,
        reference: reference || null,
        fee_amount: fee ? parseFloat(fee) : 0,
      };
    } else if (type === "gasto") {
      if (!sourceAccountId) {
        toast.error("Selecciona una cuenta origen");
        return;
      }
      const amountVal = parseFloat(operationAmount);
      if (!amountVal || amountVal <= 0) {
        toast.error("Ingresa un monto de gasto válido");
        return;
      }
      payload = {
        type: "fee",
        effective_at: effAt,
        account_id: Number(sourceAccountId),
        amount: amountVal,
        fee_amount: fee ? parseFloat(fee) : 0,
        description: concept || `Gasto desde ${sourceAccount?.name || "cuenta"}`,
        reference: reference || null,
      };
    } else if (type === "transferencia") {
      if (!sourceAccountId || !destinationAccountId) {
        toast.error("Selecciona cuenta origen y destino");
        return;
      }
      if (sourceAccountId === destinationAccountId) {
        toast.error("La cuenta origen y destino deben ser diferentes");
        return;
      }
      const opAmountVal = parseFloat(operationAmount);
      const crAmountVal = creditedAmount ? parseFloat(creditedAmount) : opAmountVal;
      if (!opAmountVal || opAmountVal <= 0) {
        toast.error("Ingresa el monto de la transferencia");
        return;
      }
      payload = {
        type: "transfer",
        effective_at: effAt,
        origin_account_id: Number(sourceAccountId),
        destination_account_id: Number(destinationAccountId),
        operation_amount: opAmountVal,
        credited_amount: crAmountVal,
        fee_amount: fee ? parseFloat(fee) : 0,
        description: concept || "Transferencia entre cuentas",
        reference: reference || null,
      };
    } else {
      // conversion
      if (!sourceAccountId || !destinationAccountId) {
        toast.error("Selecciona cuenta origen y destino para la conversión");
        return;
      }
      if (sourceAccountId === destinationAccountId) {
        toast.error("La cuenta origen y destino deben ser distintas");
        return;
      }
      const opVal = parseFloat(operationAmount);
      const crVal = parseFloat(creditedAmount);
      if (!opVal || opVal <= 0 || !crVal || crVal <= 0) {
        toast.error("Ingresa el monto operado y el acreditado");
        return;
      }
      payload = {
        type: "conversion",
        effective_at: effAt,
        origin_account_id: Number(sourceAccountId),
        destination_account_id: Number(destinationAccountId),
        operation_amount: opVal,
        credited_amount: crVal,
        exchange_rate: implicitRate || undefined,
        fee_amount: fee ? parseFloat(fee) : 0,
        tax_amount: tax ? parseFloat(tax) : 0,
        description: concept || "Conversión de divisa",
        reference: reference || null,
      };
    }

    try {
      setIsSubmitting(true);
      await createMovement(payload);
      toast.success("Movimiento de tesorería registrado exitosamente");
      router.push("/admin/finance/treasury");
    } catch (err) {
      console.error("Error al registrar movimiento:", err);
      toast.error(
        err instanceof Error
          ? err.message
          : "No se pudo guardar el movimiento. Revisa los datos e intenta nuevamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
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

      {/* Tarjeta Principal */}
      <Card className="border-border/60 shadow-md rounded-2xl overflow-hidden bg-card">
        {/* Cabecera */}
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
          {loadingAccounts ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin text-petroleo" />
              <p className="text-xs">Cargando cuentas de tesorería...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {usdtRate && (
                <div className="flex items-center justify-between p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs">
                  <span className="text-purple-700 dark:text-purple-300 font-medium flex items-center gap-1.5">
                    <RefreshCw className="h-3.5 w-3.5" /> Tasa USDT Oficial de hoy (Cotizave):
                  </span>
                  <span className="font-extrabold text-purple-900 dark:text-purple-200 font-mono text-sm">
                    1 USDT = {usdtRate.toLocaleString("es-VE", { minimumFractionDigits: 2 })} VES
                  </span>
                </div>
              )}

              {/* Sección 1: Selector de Tipo y Fecha */}
              <div className="space-y-3">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  1. Tipo de movimiento y fecha
                </Label>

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
                      className={`flex items-center justify-center gap-1 py-2 px-1.5 sm:px-3 rounded-lg text-[11px] sm:text-xs font-semibold transition-all ${
                        type === id
                          ? "bg-petroleo text-white shadow-sm scale-[1.02]"
                          : "text-muted-foreground hover:text-foreground hover:bg-background/80"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{label}</span>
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

                {/* Plataforma de Origen para Abono */}
                {type === "abono" && (
                  <div className="space-y-1.5">
                    <Label htmlFor="originPlatform" className="text-xs font-medium">
                      Plataforma u origen del abono
                    </Label>
                    <Input
                      id="originPlatform"
                      placeholder="Ej: Binance P2P, Zelle, Stripe, Efectivo, Banco"
                      value={originPlatform}
                      onChange={(e) => setOriginPlatform(e.target.value)}
                      className="text-xs sm:text-sm h-10 rounded-lg"
                    />
                  </div>
                )}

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
                            <SelectItem key={acc.id} value={String(acc.id)}>
                              {acc.name} ({acc.currency || "VES"}) — {acc.nro_account ? `Nro: ${acc.nro_account}` : acc.bank || "Caja"}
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
                            <SelectItem key={acc.id} value={String(acc.id)}>
                              {acc.name} ({acc.currency || "VES"}) — {acc.nro_account ? `Nro: ${acc.nro_account}` : acc.bank || "Caja"}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                {/* Montos segun Moneda Nativa */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="operationAmount" className="text-xs font-medium">
                      {type === "abono"
                        ? `Monto del abono (${destinationCurrency})`
                        : type === "gasto"
                        ? `Monto del gasto (${sourceCurrency})`
                        : `Monto de operación (${sourceCurrency})`}
                    </Label>
                    <div className="relative">
                      <Input
                        id="operationAmount"
                        type="number"
                        step="any"
                        required
                        placeholder="0.00"
                        value={operationAmount}
                        onChange={(e) => setOperationAmount(e.target.value)}
                        className="text-sm font-bold h-10 rounded-lg pr-16"
                      />
                      <span className="absolute right-2 top-2 text-[11px] font-extrabold text-petroleo bg-petroleo/10 px-2 py-0.5 rounded pointer-events-none">
                        {type === "abono" ? destinationCurrency : sourceCurrency}
                      </span>
                    </div>
                  </div>

                  {(type === "conversion" || type === "transferencia") && (
                    <div className="space-y-1.5">
                      <Label htmlFor="creditedAmount" className="text-xs font-medium">
                        Monto acreditado ({destinationCurrency})
                      </Label>
                      <div className="relative">
                        <Input
                          id="creditedAmount"
                          type="number"
                          step="any"
                          placeholder={type === "transferencia" ? operationAmount || "0.00" : "0.00"}
                          value={creditedAmount}
                          onChange={(e) => setCreditedAmount(e.target.value)}
                          className="text-sm font-bold h-10 rounded-lg pr-16"
                        />
                        <span className="absolute right-2 top-2 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded pointer-events-none">
                          {destinationCurrency}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Campo explícito de Comisión para Gastos */}
                  {type === "gasto" && (
                    <div className="space-y-1.5">
                      <Label htmlFor="gastoFee" className="text-xs font-medium">
                        Comisión bancaria / operadora ({sourceCurrency})
                      </Label>
                      <div className="relative">
                        <Input
                          id="gastoFee"
                          type="number"
                          step="any"
                          placeholder="0.00"
                          value={fee}
                          onChange={(e) => setFee(e.target.value)}
                          className="text-sm font-bold h-10 rounded-lg pr-16"
                        />
                        <span className="absolute right-2 top-2 text-[11px] font-extrabold text-rose-700 dark:text-rose-300 bg-rose-500/10 px-2 py-0.5 rounded pointer-events-none">
                          {sourceCurrency}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Card de Tasa Implícita en Conversión */}
                {type === "conversion" && (
                  <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20 space-y-1.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
                      <span className="text-xs font-semibold text-purple-800 dark:text-purple-300 flex items-center gap-1.5">
                        <Calculator className="h-4 w-4 shrink-0 text-purple-600" /> Tasa implícita de cambio:
                      </span>
                      {implicitRate !== null && (
                        <span className="text-xs font-mono font-bold text-purple-700 dark:text-purple-300 bg-purple-500/15 px-2 py-0.5 rounded-md self-start sm:self-auto break-all">
                          1 {sourceCurrency} = {implicitRate.toLocaleString("es-VE", { maximumFractionDigits: 4 })} {destinationCurrency}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-purple-700/80 dark:text-purple-300/80 leading-relaxed">
                      {implicitRate !== null
                        ? `Tasa calculada en tiempo real al debitar ${operationAmount} ${sourceCurrency} y acreditar ${creditedAmount} ${destinationCurrency}.`
                        : "Ingresa el monto gastado y el acreditado para ver la tasa de cambio en vivo."}
                    </p>
                  </div>
                )}
              </div>

              {/* Sección 3: Detalles Adicionales */}
              <div className="space-y-3 pt-2 border-t border-border/40">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  3. Detalles de comprobante y cargos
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

                {(type === "conversion" || type === "transferencia") && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1">
                      <Label htmlFor="fee" className="text-[11px] text-muted-foreground">Comisión (Fee)</Label>
                      <Input id="fee" type="number" step="any" placeholder="0.00" value={fee} onChange={(e) => setFee(e.target.value)} className="h-9 text-xs rounded-lg" />
                    </div>
                    {type === "conversion" && (
                      <div className="space-y-1">
                        <Label htmlFor="tax" className="text-[11px] text-muted-foreground">Impuesto (IGTF)</Label>
                        <Input id="tax" type="number" step="any" placeholder="0.00" value={tax} onChange={(e) => setTax(e.target.value)} className="h-9 text-xs rounded-lg" />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Botones de Acción */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/40">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/admin/finance/treasury")}
                  disabled={isSubmitting}
                  className="h-10 text-xs sm:text-sm px-5 rounded-lg"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-petroleo hover:bg-petroleo/90 text-white h-10 text-xs sm:text-sm px-6 font-semibold shadow-xs rounded-lg"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="mr-1.5 h-4 w-4" />
                      Guardar Movimiento
                    </>
                  )}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
