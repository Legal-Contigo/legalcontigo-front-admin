"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/shared/components/ui/badge";
import { Eye, Trash2 } from "lucide-react";
import { TableRowActions } from "@/shared/components/table-row-actions";
import type { ApiInvoice } from "@/shared/lib/api/types";

function formatCurrency(value: string | number) {
  const num = typeof value === "string" ? parseFloat(value) : value;
  return new Intl.NumberFormat("es-VE", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(num);
}

function renderInvoiceStatus(invoice: ApiInvoice) {
  if (invoice.cancelled || invoice.status === "Cancelada") {
    return <Badge variant="destructive">Cancelada</Badge>;
  }

  if (invoice.status === "Pagada") {
    return (
      <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
        Pagada
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className="border-amber-300 text-amber-700">
      Pendiente
    </Badge>
  );
}

interface InvoiceColumnsOptions {
  onView?: (invoice: ApiInvoice) => void;
  onDelete?: (invoice: ApiInvoice) => void;
}

export function getInvoiceColumns({
  onView,
  onDelete,
}: InvoiceColumnsOptions = {}): ColumnDef<ApiInvoice>[] {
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
      accessorKey: "number",
      header: "Nro. Factura",
      cell: ({ row }) => (
        <span className="font-mono font-medium">{row.original.number ?? "Por asignar"}</span>
      ),
    },
    {
      accessorKey: "nro_control",
      header: "Nro. Control",
      cell: ({ row }) => (
        <span className="font-mono text-sm">{row.original.nro_control ?? "Pendiente"}</span>
      ),
    },
    {
      accessorKey: "client",
      header: "Cliente",
      cell: ({ row }) => row.original.client ?? "—",
    },
    {
      accessorKey: "total",
      header: "Total",
      cell: ({ row }) => (
        <span className="font-semibold">{formatCurrency(row.original.total)}</span>
      ),
    },
    {
      accessorKey: "dollar",
      header: "Tasa",
      cell: ({ row }) => formatCurrency(row.original.dollar),
    },
    {
      accessorKey: "status",
      header: "Estado",
      cell: ({ row }) => renderInvoiceStatus(row.original),
    },
    {
      accessorKey: "date",
      header: "Fecha",
      cell: ({ row }) =>
        new Date(row.original.date).toLocaleDateString("es-VE", {
          year: "numeric",
          month: "short",
          day: "numeric",
        }),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <TableRowActions
          actions={[
            {
              label: "Ver detalle",
              icon: Eye,
              onClick: () => onView?.(row.original),
              disabled: !onView,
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
