"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/shared/components/ui/badge";
import type { ApiSubscription } from "@/shared/lib/api/types";

export function getSubscriptionColumns(): ColumnDef<ApiSubscription>[] {
  return [
    {
      accessorKey: "id",
      header: "ID",
      cell: ({ row }) => (
        <Badge variant="outline" className="font-mono">
          {row.original.id ?? "—"}
        </Badge>
      ),
    },
    {
      accessorKey: "client",
      header: "Cliente",
      cell: ({ row }) => (
        <span className="font-medium">{row.original.client ?? "—"}</span>
      ),
    },
    {
      accessorKey: "plan",
      header: "Plan",
      cell: ({ row }) => (
        <Badge className="bg-blue-500/10 text-blue-700 border-blue-200">
          {row.original.plan ?? "—"}
        </Badge>
      ),
    },
    {
      accessorKey: "start_date",
      header: "Fecha Inicio",
      cell: ({ row }) => {
        const date = row.original.start_date;
        if (!date) return "—";
        return new Date(date).toLocaleDateString("es-VE", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
      },
    },
    {
      accessorKey: "end_date",
      header: "Fecha Fin",
      meta: { className: "hidden md:table-cell" },
      cell: ({ row }) => {
        const date = row.original.end_date;
        if (!date) return "—";
        return new Date(date).toLocaleDateString("es-VE", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
      },
    },
    {
      accessorKey: "status",
      header: "Estado",
      meta: { className: "hidden sm:table-cell" },
      cell: ({ row }) => {
        const raw = row.original.status;
        if (raw === null || raw === undefined) return "—";
        // status puede ser numérico (1=activo, 0=inactivo) o string
        const isActive =
          raw === 1 ||
          raw === "1" ||
          (typeof raw === "string" &&
            (raw.toLowerCase() === "active" || raw.toLowerCase() === "activa"));
        const label = isActive ? "Activa" : "Inactiva";
        return (
          <Badge
            variant={isActive ? "default" : "secondary"}
            className={
              isActive
                ? "bg-green-500/10 text-green-700 border-green-200"
                : ""
            }
          >
            {label}
          </Badge>
        );
      },
    },
  ];
}
