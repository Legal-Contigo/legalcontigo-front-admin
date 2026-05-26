"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/shared/components/ui/badge";
import { Eye, Trash2 } from "lucide-react";
import { TableRowActions } from "@/shared/components/table-row-actions";
import type { ApiInvoice } from "@/shared/lib/api/types";
import { formatBsCurrency, formatExchangeRate } from "@/shared/lib/currency";

function renderInvoiceStatus(invoice: ApiInvoice) {
  if (invoice.cancelled || invoice.status === "Cancelada") {
    return (
      <Badge variant="outline" className="border-destructive/20 bg-destructive/10 text-destructive dark:border-destructive/30 dark:bg-destructive/5 dark:text-red-400 font-semibold px-2.5 py-0.5 rounded-full shadow-sm shadow-destructive/5">
        Cancelada
      </Badge>
    );
  }

  if (invoice.status === "Pagada") {
    return (
      <Badge variant="outline" className="border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/5 dark:text-emerald-400 font-semibold px-2.5 py-0.5 rounded-full shadow-sm shadow-emerald-500/5">
        Pagada
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className="border-amber-500/20 bg-amber-500/10 text-amber-600 dark:border-amber-500/30 dark:bg-amber-500/5 dark:text-amber-400 font-semibold px-2.5 py-0.5 rounded-full shadow-sm shadow-amber-500/5">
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
        <span className="font-semibold">{formatBsCurrency(row.original.total)}</span>
      ),
    },
    {
      accessorKey: "dollar",
      header: "Tasa",
      cell: ({ row }) => formatExchangeRate(row.original.dollar),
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
