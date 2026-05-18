"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/shared/components/ui/badge";
import { Check, Pencil, Trash2, X } from "lucide-react";
import { TableRowActions, type TableRowActionItem } from "@/shared/components/table-row-actions";
import type { ApiPayment } from "@/shared/lib/api/types";
import { formatBsCurrency, formatExchangeRate } from "@/shared/lib/currency";

interface PaymentColumnsOptions {
  onApprove?: (payment: ApiPayment) => void;
  onReject?: (payment: ApiPayment) => void;
  onEdit?: (payment: ApiPayment) => void;
  onDelete?: (payment: ApiPayment) => void;
  isActionDisabled?: (payment: ApiPayment) => boolean;
}

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("es-VE", { year: "numeric", month: "short", day: "numeric" });
}

export function getPaymentColumns({
  onApprove,
  onReject,
  onEdit,
  onDelete,
  isActionDisabled,
}: PaymentColumnsOptions = {}): ColumnDef<ApiPayment>[] {
  return [
    {
      accessorKey: "id",
      header: "ID",
      cell: ({ row }) => (
        <Badge variant="outline" className="font-mono">
          {row.original.id}
        </Badge>
      ),
    },
    {
      accessorKey: "amount",
      header: "Monto (Bs.)",
      cell: ({ row }) => (
        <span className="font-semibold">{formatBsCurrency(row.original.amount)}</span>
      ),
    },
    {
      accessorKey: "account",
      header: "Cuenta",
      cell: ({ row }) => row.original.account ?? "—",
    },
    {
      accessorKey: "payment_method",
      header: "Método",
      cell: ({ row }) => row.original.payment_method ?? "—",
    },
    {
      accessorKey: "date_payment",
      header: "Fecha",
      cell: ({ row }) => formatDate(row.original.date_payment),
    },
    {
      accessorKey: "dollar",
      header: "Tasa",
      cell: ({ row }) => {
        const v = row.original.dollar;
        return typeof v === "number" || typeof v === "string" ? formatExchangeRate(v) : "—";
      },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const payment = row.original;
        const actions: TableRowActionItem[] = [];
        const disabled = isActionDisabled?.(payment) ?? false;
        const canValidate = payment.status == null || String(payment.status) === "1";

        if (onApprove && canValidate) {
          actions.push({
            label: "Aceptar documento",
            icon: Check,
            onClick: () => onApprove(payment),
            disabled,
          });
        }

        if (onReject && canValidate) {
          actions.push({
            label: "Rechazar documento",
            icon: X,
            onClick: () => onReject(payment),
            destructive: true,
            disabled,
          });
        }

        actions.push(
          {
            label: "Editar",
            icon: Pencil,
            onClick: () => onEdit?.(payment),
            disabled: disabled || !onEdit,
          },
          {
            label: "Eliminar",
            icon: Trash2,
            onClick: () => onDelete?.(payment),
            destructive: true,
            disabled: disabled || !onDelete,
          },
        );

        return <TableRowActions actions={actions} />;
      },
    },
  ];
}
