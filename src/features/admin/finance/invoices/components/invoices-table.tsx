"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { MoreHorizontal, Eye, Trash2, CheckCircle, XCircle } from "lucide-react";
import type { ApiInvoice } from "@/shared/lib/api/types";

function formatCurrency(value: string | number) {
  const num = typeof value === "string" ? parseFloat(value) : value;
  return new Intl.NumberFormat("es-VE", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(num);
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
      accessorKey: "number",
      header: "Nro. Factura",
      cell: ({ row }) => (
        <span className="font-mono font-medium">{row.original.number}</span>
      ),
    },
    {
      accessorKey: "nro_control",
      header: "Nro. Control",
      cell: ({ row }) => (
        <span className="font-mono text-sm">{row.original.nro_control}</span>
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
      accessorKey: "total_to_pay",
      header: "Por Pagar",
      cell: ({ row }) => formatCurrency(row.original.total_to_pay),
    },
    {
      accessorKey: "is_paid",
      header: "Pagada",
      cell: ({ row }) =>
        row.original.is_paid ? (
          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
            <CheckCircle className="mr-1 h-3 w-3" /> Sí
          </Badge>
        ) : (
          <Badge variant="outline" className="text-amber-600">
            <XCircle className="mr-1 h-3 w-3" /> No
          </Badge>
        ),
    },
    {
      accessorKey: "cancelled",
      header: "Estado",
      cell: ({ row }) =>
        row.original.cancelled ? (
          <Badge variant="destructive">Anulada</Badge>
        ) : (
          <Badge variant="default">Activa</Badge>
        ),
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
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Abrir menú</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onView?.(row.original)}>
              <Eye className="mr-2 h-4 w-4" />
              Ver Detalle
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive"
              onClick={() => onDelete?.(row.original)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Eliminar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];
}
