"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { handleActionError } from "@/shared/lib/forms";
import { getAccounts, getUsdtToday, createMovement, getAccountCurrencyCode } from "@/shared/lib/api";
import type { ApiAccount, CreateMovementPayloadApi } from "@/shared/lib/api";
import type { TreasuryMovementType } from "../types";

export function useCreateTreasuryMovement() {
  const router = useRouter();

  const [accounts, setAccounts] = React.useState<ApiAccount[]>([]);
  const [usdtRate, setUsdtRate] = React.useState<number | null>(null);
  const [loadingAccounts, setLoadingAccounts] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const [type, setType] = React.useState<TreasuryMovementType>("conversion");
  const [sourceAccountId, setSourceAccountId] = React.useState<string>("");
  const [destinationAccountId, setDestinationAccountId] = React.useState<string>("");
  const [originPlatform, setOriginPlatform] = React.useState<string>("");
  const [adjustmentDirection, setAdjustmentDirection] = React.useState<"IN" | "OUT">("OUT");
  const [operationAmount, setOperationAmount] = React.useState<string>("");
  const [creditedAmount, setCreditedAmount] = React.useState<string>("");
  const [fee, setFee] = React.useState<string>("");
  const [tax, setTax] = React.useState<string>("");
  const [concept, setConcept] = React.useState<string>("");
  const [reference, setReference] = React.useState<string>("");
  const [effectiveDate, setEffectiveDate] = React.useState<Date | undefined>(() => new Date());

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
        handleActionError(err, "No se pudieron cargar las cuentas de tesorería");
      } finally {
        setLoadingAccounts(false);
      }
    }
    loadAccounts();
  }, []);

  const getAccountCurrency = React.useCallback((acc?: ApiAccount | null): string => {
    return getAccountCurrencyCode(acc);
  }, []);

  const sourceAccount = accounts.find((a) => String(a.id) === sourceAccountId);
  const destinationAccount = accounts.find((a) => String(a.id) === destinationAccountId);
  const sourceCurrency = getAccountCurrency(sourceAccount);
  const destinationCurrency = getAccountCurrency(destinationAccount);

  const implicitRate = React.useMemo(() => {
    const op = parseFloat(operationAmount);
    const cr = parseFloat(creditedAmount);
    if (op > 0 && cr > 0) return cr / op;
    return null;
  }, [operationAmount, creditedAmount]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;

    const targetDate = effectiveDate || new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const effAt = `${targetDate.getFullYear()}-${pad(targetDate.getMonth() + 1)}-${pad(targetDate.getDate())} ${pad(targetDate.getHours())}:${pad(targetDate.getMinutes())}:${pad(targetDate.getSeconds())}`;

    let payload: CreateMovementPayloadApi;

    if (type === "ajuste") {
      if (!sourceAccountId) {
        toast.error("Selecciona la cuenta a ajustar");
        return;
      }
      const amountVal = parseFloat(operationAmount);
      if (!amountVal || amountVal <= 0) {
        toast.error("Ingresa un monto de ajuste válido");
        return;
      }
      if (!concept.trim()) {
        toast.error("El motivo o descripción del ajuste es obligatorio");
        return;
      }
      payload = {
        type: "adjustment",
        effective_at: effAt,
        account_id: Number(sourceAccountId),
        direction: adjustmentDirection,
        amount: amountVal,
        description: concept.trim(),
        reference: reference || null,
        fee_amount: fee ? parseFloat(fee) : 0,
      };
    } else if (type === "abono") {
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
      handleActionError(
        err,
        "No se pudo guardar el movimiento. Revisa los datos e intenta nuevamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    router,
    accounts,
    usdtRate,
    loadingAccounts,
    isSubmitting,
    type,
    setType,
    sourceAccountId,
    setSourceAccountId,
    destinationAccountId,
    setDestinationAccountId,
    originPlatform,
    setOriginPlatform,
    adjustmentDirection,
    setAdjustmentDirection,
    operationAmount,
    setOperationAmount,
    creditedAmount,
    setCreditedAmount,
    fee,
    setFee,
    tax,
    setTax,
    concept,
    setConcept,
    reference,
    setReference,
    effectiveDate,
    setEffectiveDate,
    sourceAccount,
    destinationAccount,
    sourceCurrency,
    destinationCurrency,
    implicitRate,
    getAccountCurrency,
    handleSubmit,
  };
}
