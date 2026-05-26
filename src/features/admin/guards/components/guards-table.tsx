"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/shared/components/ui/badge";
import { cn } from "@/shared/lib/utils";
import { Pencil, Trash2 } from "lucide-react";
import { TableRowActions } from "@/shared/components/table-row-actions";
import type { ApiGuard } from "@/shared/lib/api/types";

interface GuardColumnsOptions {
  onEdit?: (guard: ApiGuard) => void;
  onDelete?: (guard: ApiGuard) => void;
}

export function getGuardColumns({
  onEdit,
  onDelete,
}: GuardColumnsOptions = {}): ColumnDef<ApiGuard>[] {
  return [
    {
      accessorKey: "id",
      header: "ID",
      cell: ({ row }) => (
        <span className="font-mono text-muted-foreground">#{row.original.id}</span>
      ),
    },
    {
      accessorKey: "lawyer_name",
      header: "Abogado",
      cell: ({ row }) => (
        <span className="font-medium">
          {row.original.lawyer_name ?? `Abogado #${row.original.lawyer_id}`}
        </span>
      ),
    },
    {
      accessorKey: "since",
      header: "Desde",
      cell: ({ row }) => {
        const date = row.original.since;
        if (!date) return "—";
        return new Date(date).toLocaleString("es-VE", {
          dateStyle: "medium",
          timeStyle: "short",
        });
      },
    },
    {
      accessorKey: "until",
      header: "Hasta",
      meta: { className: "hidden sm:table-cell" },
      cell: ({ row }) => {
        const date = row.original.until;
        if (!date) return "—";
        return new Date(date).toLocaleString("es-VE", {
          dateStyle: "medium",
          timeStyle: "short",
        });
      },
    },
    {
      id: "status",
      header: "Estado",
      cell: ({ row }) => {
        const now = new Date();
        const since = new Date(row.original.since);
        const until = new Date(row.original.until);
        const isActive = now >= since && now <= until;
        const isPast = now > until;
        return (
          <Badge
            variant="outline"
            className={cn(
              "text-[10px] px-2 py-0.5 font-semibold rounded-full border",
              isActive
                ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-500/10 dark:text-green-400 dark:border-green-500/20"
                : isPast
                  ? "bg-muted/40 text-muted-foreground border-border/40 dark:bg-muted/10 dark:text-muted-foreground/70 dark:border-border/10"
                  : "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20"
            )}
          >
            {isActive ? "En Curso" : isPast ? "Finalizada" : "Programada"}
          </Badge>
        );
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
