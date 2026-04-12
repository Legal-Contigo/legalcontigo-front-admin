"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/shared/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";
import { TableRowActions } from "@/shared/components/table-row-actions";
import type { ApiLawyer } from "@/shared/lib/api/types";

interface LawyerColumnsOptions {
  onEdit?: (lawyer: ApiLawyer) => void;
  onDelete?: (lawyer: ApiLawyer) => void;
}

export function getLawyerColumns({
  onEdit,
  onDelete,
}: LawyerColumnsOptions = {}): ColumnDef<ApiLawyer>[] {
  return [
    {
      accessorKey: "name",
      header: "Nombre",
      cell: ({ row }) => {
        const l = row.original;
        const fullName = [l.name, l.second_name, l.last_name, l.second_last_name]
          .filter(Boolean)
          .join(" ");
        return <span className="font-medium">{fullName}</span>;
      },
    },
    {
      accessorKey: "identification",
      header: "Cédula",
      cell: ({ row }) => (
        <span>
          {row.original.type}-{row.original.identification}
        </span>
      ),
    },
    {
      accessorKey: "email",
      header: "Email",
      meta: { className: "hidden md:table-cell" },
    },
    {
      accessorKey: "code_inpre",
      header: "INPRE",
      meta: { className: "hidden lg:table-cell" },
      cell: ({ row }) => (
        <Badge variant="outline" className="font-mono">
          {row.original.code_inpre || "—"}
        </Badge>
      ),
    },
    {
      accessorKey: "is_active",
      header: "Estado",
      cell: ({ row }) => {
        const active = row.original.is_active === "1" || row.original.is_active === "true";
        return (
          <Badge
            variant={active ? "default" : "secondary"}
            className={active ? "bg-green-500/10 text-green-700 border-green-200" : ""}
          >
            {active ? "Activo" : "Inactivo"}
          </Badge>
        );
      },
    },
    {
      accessorKey: "created_at",
      header: "Registrado",
      meta: { className: "hidden sm:table-cell" },
      cell: ({ row }) => {
        const date = row.original.created_at;
        if (!date) return "—";
        return new Date(date).toLocaleDateString("es-VE", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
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
