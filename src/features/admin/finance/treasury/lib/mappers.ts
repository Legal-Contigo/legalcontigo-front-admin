import { getAccountCurrencyCode } from "@/shared/lib/api";
import type { ApiMovement } from "@/shared/lib/api";
import type { TreasuryMovement } from "../types";

export function mapApiMovementToTreasuryMovement(mov: ApiMovement): TreasuryMovement {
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
  const primaryAccountName =
    mov.account_name || outLine?.account?.name || inLine?.account?.name || undefined;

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
    sourceAccountName:
      outLine?.account?.name || mov.source_account || (uiType === "gasto" ? primaryAccountName : undefined),
    destinationAccountId: inLine?.account_id,
    destinationAccountName:
      inLine?.account?.name || mov.destination_account || (uiType === "abono" ? primaryAccountName : undefined),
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
}
