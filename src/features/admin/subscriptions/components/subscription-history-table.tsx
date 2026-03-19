"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/shared/components/ui/badge";
import type { ApiSubscriptionHistory } from "@/shared/lib/api/types";

export function getSubscriptionHistoryColumns(): ColumnDef<ApiSubscriptionHistory>[] {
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
      accessorKey: "type_change",
      header: "Tipo de Cambio",
      cell: ({ row }) => {
        const type = row.original.type_change;
        if (!type) return "—";
        return <Badge variant="outline">{type}</Badge>;
      },
    },
    {
      accessorKey: "amount",
      header: "Monto",
      meta: { className: "hidden sm:table-cell" },
      cell: ({ row }) => {
        const amount = row.original.amount;
        if (!amount) return "—";
        return (
          <span className="font-mono text-green-700">${amount}</span>
        );
      },
    },
    {
      accessorKey: "change_date",
      header: "Fecha de Cambio",
      cell: ({ row }) => {
        const date = row.original.change_date;
        if (!date) return "—";
        return new Date(date).toLocaleDateString("es-VE", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
      },
    },
    {
      accessorKey: "since_date",
      header: "Desde",
      meta: { className: "hidden md:table-cell" },
      cell: ({ row }) => {
        const date = row.original.since_date;
        if (!date) return "—";
        return new Date(date).toLocaleDateString("es-VE", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
      },
    },
    {
      accessorKey: "until_date",
      header: "Hasta",
      meta: { className: "hidden md:table-cell" },
      cell: ({ row }) => {
        const date = row.original.until_date;
        if (!date) return "—";
        return new Date(date).toLocaleDateString("es-VE", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
      },
    },
  ];
}
