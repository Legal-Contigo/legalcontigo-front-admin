"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/shared/components/ui/badge";
import { Eye, Trash2 } from "lucide-react";
import { TableRowActions } from "@/shared/components/table-row-actions";
import type { ApiEstimate } from "@/shared/lib/api/types";
import { formatBsCurrency } from "@/shared/lib/currency";

const STATUS_MAP: Record<number, { label: string; variant: "default" | "secondary" | "outline" }> = {
  1: { label: "Pendiente", variant: "outline" },
  2: { label: "Rechazado", variant: "secondary" },
  3: { label: "Aceptado", variant: "default" },
};

interface EstimateColumnsOptions {
  onView?: (estimate: ApiEstimate) => void;
  onDelete?: (estimate: ApiEstimate) => void;
}

function getLawyerName(lawyer: ApiEstimate["lawyer"]) {
  if (!lawyer) {
    return "—";
  }

  if (typeof lawyer === "string") {
    return lawyer;
  }

  return lawyer.name?.trim() || `${lawyer.first_names ?? ""} ${lawyer.last_names ?? ""}`.trim() || "—";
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
      id: "lawyer",
      accessorFn: (row) => getLawyerName(row.lawyer),
      header: "Abogado",
      cell: ({ getValue }) => getValue<string>(),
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
          {formatBsCurrency(row.original.amount)}
        </span>
      ),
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
        row.original.created_at
          ? new Date(row.original.created_at).toLocaleDateString("es-VE", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })
          : "—",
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
