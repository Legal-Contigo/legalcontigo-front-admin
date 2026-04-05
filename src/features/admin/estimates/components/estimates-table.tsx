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
import { MoreHorizontal, Eye, Trash2, CheckCircle2 } from "lucide-react";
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
  onAccept?: (estimate: ApiEstimate) => void;
  onDelete?: (estimate: ApiEstimate) => void;
}

export function getEstimateColumns({
  onView,
  onAccept,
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
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Abrir menú</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onView?.(row.original)}>
              <Eye className="mr-2 h-4 w-4" />
              Ver Detalle
            </DropdownMenuItem>
            {row.original.status !== 3 && (
              <DropdownMenuItem onClick={() => onAccept?.(row.original)}>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Aceptar
              </DropdownMenuItem>
            )}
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
