"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/shared/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";
import { TableRowActions } from "@/shared/components/table-row-actions";
import type { ApiPlan } from "@/shared/lib/api/types";

interface PlanColumnsOptions {
  onEdit?: (plan: ApiPlan) => void;
  onDelete?: (plan: ApiPlan) => void;
}

export function getPlanColumns({
  onEdit,
  onDelete,
}: PlanColumnsOptions = {}): ColumnDef<ApiPlan>[] {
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
      header: "Nombre del Plan",
      cell: ({ row }) => (
        <span className="font-medium">{row.original.name}</span>
      ),
    },
    {
      accessorKey: "price",
      header: "Precio",
      cell: ({ row }) => {
        const price = row.original.price;
        return (
          <Badge variant="outline" className="border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/5 dark:text-emerald-400 font-semibold px-2.5 py-0.5 rounded-full shadow-sm shadow-emerald-500/5">
            ${price}
          </Badge>
        );
      },
    },
    {
      accessorKey: "duration",
      header: "Duración",
      cell: ({ row }) => {
        const duration = row.original.duration;
        return <span>{duration} días</span>;
      },
    },
    {
      accessorKey: "minutes_limit",
      header: "Límite de Minutos",
      cell: ({ row }) => {
        const minutes = row.original.minutes_limit ?? 60;
        return <span className="font-medium">{minutes} min</span>;
      },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const actions = [];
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
