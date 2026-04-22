"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/shared/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";
import { TableRowActions, type TableRowActionItem } from "@/shared/components/table-row-actions";
import type { ApiPaymentMethod } from "@/shared/lib/api/types";

interface PaymentMethodColumnsOptions {
  onEdit?: (method: ApiPaymentMethod) => void;
  onDelete?: (method: ApiPaymentMethod) => void;
}

export function getPaymentMethodColumns({
  onEdit,
  onDelete,
}: PaymentMethodColumnsOptions = {}): ColumnDef<ApiPaymentMethod>[] {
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
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const actions: TableRowActionItem[] = [];

        if (onEdit) {
          actions.push({
            label: "Editar",
            icon: Pencil,
            onClick: () => onEdit(row.original),
          });
        }

        if (onDelete) {
          actions.push({
            label: "Eliminar",
            icon: Trash2,
            onClick: () => onDelete(row.original),
            destructive: true,
          });
        }

        return <TableRowActions actions={actions} />;
      },
    },
  ];
}
