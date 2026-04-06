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
import type { ApiPayment } from "@/shared/lib/api/types";

interface PaymentColumnsOptions {
  onEdit?: (payment: ApiPayment) => void;
  onDelete?: (payment: ApiPayment) => void;
}

function formatCurrency(value: string | number) {
  const num = typeof value === "string" ? parseFloat(value) : value;
  return new Intl.NumberFormat("es-VE", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(num);
}

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("es-VE", { year: "numeric", month: "short", day: "numeric" });
}

export function getPaymentColumns({
  onEdit,
  onDelete,
}: PaymentColumnsOptions = {}): ColumnDef<ApiPayment>[] {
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
      accessorKey: "code",
      header: "Código",
      cell: ({ row }) => (
        <span className="font-mono text-sm font-medium">{row.original.code}</span>
      ),
    },
    {
      accessorKey: "amount",
      header: "Monto",
      cell: ({ row }) => (
        <span className="font-semibold">{formatCurrency(row.original.amount)}</span>
      ),
    },
    {
      accessorKey: "account",
      header: "Cuenta",
      cell: ({ row }) => row.original.account ?? "—",
    },
    {
      accessorKey: "payment_method",
      header: "Método",
      cell: ({ row }) => row.original.payment_method ?? "—",
    },
    {
      accessorKey: "date_payment",
      header: "Fecha",
      cell: ({ row }) => formatDate(row.original.date_payment),
    },
    {
      accessorKey: "dollar",
      header: "Tasa $",
      cell: ({ row }) => {
        const v = row.original.dollar;
        return typeof v === "number" || typeof v === "string" ? formatCurrency(v) : "—";
      },
    },
    // {
    //   id: "actions",
    //   header: "",
    //   cell: ({ row }) => (
    //     <DropdownMenu>
    //       <DropdownMenuTrigger asChild>
    //         <Button variant="ghost" size="icon" className="h-8 w-8">
    //           <MoreHorizontal className="h-4 w-4" />
    //           <span className="sr-only">Abrir menú</span>
    //         </Button>
    //       </DropdownMenuTrigger>
    //       <DropdownMenuContent align="end">
    //         <DropdownMenuItem onClick={() => onEdit?.(row.original)}>
    //           <Pencil className="mr-2 h-4 w-4" />
    //           Editar
    //         </DropdownMenuItem>
    //         <DropdownMenuSeparator />
    //         <DropdownMenuItem
    //           className="text-destructive"
    //           onClick={() => onDelete?.(row.original)}
    //         >
    //           <Trash2 className="mr-2 h-4 w-4" />
    //           Eliminar
    //         </DropdownMenuItem>
    //       </DropdownMenuContent>
    //     </DropdownMenu>
    //   ),
    // },
  ];
}
