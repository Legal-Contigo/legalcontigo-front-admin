"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Pencil, Trash2 } from "lucide-react";
import { TableRowActions } from "@/shared/components/table-row-actions";
import type { ApiAvailability } from "@/shared/lib/api/types";

interface AvailabilityColumnsOptions {
  onEdit?: (availability: ApiAvailability) => void;
  onDelete?: (availability: ApiAvailability) => void;
}

export function getAvailabilityColumns({
  onEdit,
  onDelete,
}: AvailabilityColumnsOptions = {}): ColumnDef<ApiAvailability>[] {
  return [
    {
      accessorKey: "id",
      header: "ID",
      cell: ({ row }) => (
        <span className="font-mono text-muted-foreground">#{row.original.id}</span>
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
      accessorKey: "since",
      header: "Hora Inicio",
      cell: ({ row }) => (
        <span className="font-mono">{row.original.since}</span>
      ),
    },
    {
      accessorKey: "until",
      header: "Hora Fin",
      cell: ({ row }) => (
        <span className="font-mono">{row.original.until}</span>
      ),
    },
    {
      accessorKey: "description",
      header: "Descripción",
      meta: { className: "hidden sm:table-cell" },
      cell: ({ row }) => (
        <span className="text-muted-foreground max-w-[300px] truncate block">
          {row.original.description || "—"}
        </span>
      ),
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
