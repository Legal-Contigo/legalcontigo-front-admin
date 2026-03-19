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
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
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
            className={
              isActive
                ? "bg-green-500/10 text-green-700 border-green-200"
                : isPast
                  ? "text-muted-foreground"
                  : "bg-blue-500/10 text-blue-700 border-blue-200"
            }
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
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Abrir menú</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit?.(row.original)}>
              <Pencil className="mr-2 h-4 w-4" />
              Editar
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
