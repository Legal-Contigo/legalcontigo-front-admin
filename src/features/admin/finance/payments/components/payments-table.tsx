"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/shared/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";
import { TableRowActions } from "@/shared/components/table-row-actions";
import type { ApiPayment } from "@/shared/lib/api/types";

interface PaymentColumnsOptions {
  onEdit?: (payment: ApiPayment) => void;
  onDelete?: (payment: ApiPayment) => void;
}

function formatCurrency(value: string | number) {
  const num = typeof value === "string" ? parseFloat(value) : value;
  return new Intl.NumberFormat("es-VE", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(num);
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
      accessorKey: "code",
      header: "Código",
      cell: ({ row }) => (
        <span className="font-mono text-sm font-medium">{row.original.code}</span>
      ),
    },
    {
      accessorKey: "amount",
      header: "Monto",
      cell: ({ row }) => (
        <span className="font-semibold">{formatCurrency(row.original.amount)}</span>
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
      header: "Tasa $",
      cell: ({ row }) => {
        const v = row.original.dollar;
        return typeof v === "number" || typeof v === "string" ? formatCurrency(v) : "—";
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
