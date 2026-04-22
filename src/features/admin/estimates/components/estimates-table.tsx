"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/shared/components/ui/badge";
import { Eye, Trash2 } from "lucide-react";
import { TableRowActions } from "@/shared/components/table-row-actions";
import type { ApiEstimate } from "@/shared/lib/api/types";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("es-VE", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

const STATUS_MAP: Record<number, { label: string; variant: "default" | "secondary" | "outline" }> = {
  1: { label: "Pendiente", variant: "outline" },
  2: { label: "En proceso", variant: "secondary" },
  3: { label: "Aceptado", variant: "default" },
};

interface EstimateColumnsOptions {
  onView?: (estimate: ApiEstimate) => void;
  onDelete?: (estimate: ApiEstimate) => void;
}

export function getEstimateColumns({
  onView,
  onDelete,
}: EstimateColumnsOptions = {}): ColumnDef<ApiEstimate>[] {
  return [
    {
      accessorKey: "code",
      header: "Código",
      cell: ({ row }) => (
        <span className="font-mono font-medium">{row.original.code}</span>
      ),
    },
    {
      accessorKey: "lawyer",
      header: "Abogado",
      cell: ({ row }) => row.original.lawyer,
    },
    {
      accessorKey: "subject",
      header: "Materia",
      cell: ({ row }) => (
        <Badge variant="secondary">{row.original.subject}</Badge>
      ),
    },
    {
      accessorKey: "come_from_case",
      header: "Caso Origen",
      cell: ({ row }) => (
        <span className="font-mono text-sm">{row.original.come_from_case ?? "—"}</span>
      ),
    },
    {
      accessorKey: "amount",
      header: "Monto (Bs.)",
      cell: ({ row }) => (
        <span className="font-semibold">
          {formatCurrency(row.original.amount)}
        </span>
      ),
    },
    {
      accessorKey: "amount_usd",
      header: "Monto (USD)",
      cell: ({ row }) => formatCurrency(row.original.amount_usd),
    },
    {
      accessorKey: "status",
      header: "Estado",
      cell: ({ row }) => {
        const s = STATUS_MAP[row.original.status] ?? { label: "Desconocido", variant: "outline" as const };
        return <Badge variant={s.variant}>{s.label}</Badge>;
      },
    },
    {
      accessorKey: "created_at",
      header: "Fecha",
      cell: ({ row }) =>
        new Date(row.original.created_at).toLocaleDateString("es-VE", {
          year: "numeric",
          month: "short",
          day: "numeric",
        }),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <TableRowActions
          actions={[
            {
              label: "Ver detalle",
              icon: Eye,
              onClick: () => onView?.(row.original),
              disabled: !onView,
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
