"use client";

import type { ColumnDef } from "@tanstack/react-table";

import { Badge } from "@/shared/components/ui/badge";
import type { ApiLead } from "@/shared/lib/api/types";

function formatDate(value: string | null): string {
  if (!value) return "Sin fecha";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("es-VE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function getLeadColumns(): ColumnDef<ApiLead>[] {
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
      accessorKey: "full_name",
      header: "Lead",
      cell: ({ row }) => (
        <div className="space-y-0.5">
          <p className="font-medium text-foreground">{row.original.full_name}</p>
          <p className="text-xs text-muted-foreground">{row.original.email ?? "Sin correo"}</p>
        </div>
      ),
    },
    {
      accessorKey: "phone",
      header: "Teléfono",
      cell: ({ row }) => row.original.phone ?? "Sin teléfono",
    },
    {
      accessorKey: "is_valid",
      header: "Estado",
      cell: ({ row }) => (
        <Badge
          variant="outline"
          className={row.original.is_valid
            ? "border-emerald-200 bg-emerald-500/10 text-emerald-700"
            : "border-amber-200 bg-amber-500/10 text-amber-700"
          }
        >
          {row.original.is_valid ? "Válido" : "Pendiente"}
        </Badge>
      ),
    },
    {
      accessorKey: "created_at",
      header: "Creado",
      cell: ({ row }) => formatDate(row.original.created_at),
    },
  ];
}
