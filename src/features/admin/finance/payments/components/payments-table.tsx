"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/shared/components/ui/badge";
import { Check, CheckCircle2, Clock3, Pencil, Trash2, X, XCircle } from "lucide-react";
import { TableRowActions, type TableRowActionItem } from "@/shared/components/table-row-actions";
import type { ApiPayment, PaymentStatus } from "@/shared/lib/api/types";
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

const PAYMENT_STATUS_MAP: Record<PaymentStatus, {
  label: string;
  className: string;
  icon: typeof Clock3;
}> = {
  1: {
    label: "Pendiente",
    className: "border-warning/30 bg-warning/10 text-warning",
    icon: Clock3,
  },
  2: {
    label: "Rechazado",
    className: "border-destructive/25 bg-destructive/10 text-destructive",
    icon: XCircle,
  },
  3: {
    label: "Pagado",
    className: "border-success/25 bg-success/10 text-success",
    icon: CheckCircle2,
  },
};

function getPaymentStatusConfig(status: PaymentStatus) {
  return PAYMENT_STATUS_MAP[status];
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
      accessorKey: "reference",
      header: "Referencia",
      cell: ({ row }) => (
        <Badge variant="outline" className="font-mono">
          {row.original.reference}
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
      accessorKey: "status",
      header: "Estado",
      cell: ({ row }) => {
        const config = getPaymentStatusConfig(row.original.status);
        const Icon = config.icon;

        return (
          <Badge variant="outline" className={config.className}>
            <Icon className="h-3.5 w-3.5" />
            {config.label}
          </Badge>
        );
      },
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
        const canValidate = payment.status === 1;

        if (onApprove && canValidate) {
          actions.push({
            label: "Aceptar pago",
            icon: Check,
            onClick: () => onApprove(payment),
            disabled,
          });
        }

        if (onReject && canValidate) {
          actions.push({
            label: "Rechazar pago",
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
