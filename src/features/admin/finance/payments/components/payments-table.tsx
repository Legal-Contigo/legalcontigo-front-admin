"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/shared/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";
import { TableRowActions } from "@/shared/components/table-row-actions";
import type { ApiPayment } from "@/shared/lib/api/types";
import { formatBsCurrency, formatExchangeRate } from "@/shared/lib/currency";

interface PaymentColumnsOptions {
  onEdit?: (payment: ApiPayment) => void;
  onDelete?: (payment: ApiPayment) => void;
}

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("es-VE", { year: "numeric", month: "short", day: "numeric" });
}

export function getPaymentColumns({
  onEdit,
  onDelete,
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
      cell: ({ row }) => (
        <TableRowActions
          actions={[
            {
              label: "Editar",
              icon: Pencil,
              onClick: () => onEdit?.(row.original),
              disabled: !onEdit,
            },
            {
              label: "Eliminar",
              icon: Trash2,
              onClick: () => onDelete?.(row.original),
              destructive: true,
              disabled: !onDelete,
            },
          ]}
        />
      ),
    },
  ];
}
