"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/shared/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";
import { TableRowActions } from "@/shared/components/table-row-actions";
import type { ApiSubject } from "@/shared/lib/api/types";

interface SubjectColumnsOptions {
  onEdit?: (subject: ApiSubject) => void;
  onDelete?: (subject: ApiSubject) => void;
}

export function getSubjectColumns({
  onEdit,
  onDelete,
}: SubjectColumnsOptions = {}): ColumnDef<ApiSubject>[] {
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
      header: "Materia",
      cell: ({ row }) => (
        <span className="font-medium capitalize">{row.original.name}</span>
      ),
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
