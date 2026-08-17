"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/shared/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";
import { TableRowActions } from "@/shared/components/table-row-actions";
import type { ApiAccount } from "@/shared/lib/api/types";

interface AccountColumnsOptions {
  onEdit?: (account: ApiAccount) => void;
  onDelete?: (account: ApiAccount) => void;
}

const TYPE_LABELS: Record<string, string> = {
  BANCARIA: "Bancaria",
  "CAJA / WALLET": "Caja / Wallet",
  EFECTIVO: "Efectivo",
  "Pago Movil": "Pago Móvil",
  "Punto De Venta (PDV)": "Punto de Venta",
  Biopago: "Biopago",
  banco: "Bancaria",
  caja: "Caja / Wallet",
};

export function getAccountColumns({
  onEdit,
  onDelete,
}: AccountColumnsOptions = {}): ColumnDef<ApiAccount>[] {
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
      accessorKey: "name",
      header: "Nombre",
      cell: ({ row }) => (
        <span className="font-medium">{row.original.name}</span>
      ),
    },
    {
      accessorKey: "type",
      header: "Tipo",
      cell: ({ row }) => (
        <Badge variant="secondary" className="capitalize">
          {TYPE_LABELS[row.original.type] ?? row.original.type}
        </Badge>
      ),
    },
    {
      accessorKey: "nro_account",
      header: "Nro. Cuenta",
      cell: ({ row }) => (
        <span className="font-mono text-sm">{row.original.nro_account ?? "\u2014"}</span>
      ),
    },
    {
      accessorKey: "bank",
      header: "Banco",
      cell: ({ row }) => row.original.bank ?? "\u2014",
    },
    {
      accessorKey: "currency",
      header: "Moneda",
      cell: ({ row }) => {
        const rawCurr = row.original.currency;
        const curr = typeof rawCurr === "string" && rawCurr.trim() !== ""
          ? rawCurr
          : row.original.currency_id === 3
          ? "USDT"
          : row.original.currency_id === 2
          ? "USD"
          : "VES";
        return (
          <Badge variant="outline" className="font-semibold text-petroleo bg-petroleo/5 border-petroleo/20">
            {curr}
          </Badge>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Estado",
      cell: ({ row }) => {
        const status = row.original.status ?? "Activa";
        const isActive = status.toLowerCase() === "activa";
        return (
          <Badge
            variant={isActive ? "default" : "secondary"}
            className={
              isActive
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 font-medium"
                : "bg-muted text-muted-foreground font-medium"
            }
          >
            {status}
          </Badge>
        );
      },
    },
    {
      accessorKey: "description",
      header: "Descripción",
      cell: ({ row }) => row.original.description ?? "\u2014",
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
