"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/shared/components/ui/badge";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { TableRowActions } from "@/shared/components/table-row-actions";
import type { ApiLawyer } from "@/shared/lib/api/types";

interface LawyerColumnsOptions {
  onView?: (lawyer: ApiLawyer) => void;
  onEdit?: (lawyer: ApiLawyer) => void;
  onDelete?: (lawyer: ApiLawyer) => void;
}

const activeBadgeClass =
  "border shadow-sm bg-emerald-100/95 text-emerald-950 border-emerald-300/80 dark:bg-emerald-500/20 dark:text-emerald-100 dark:border-emerald-400/35";

const inactiveBadgeClass =
  "border shadow-sm bg-slate-100/95 text-slate-800 border-slate-300/80 dark:bg-slate-300/12 dark:text-slate-100 dark:border-slate-200/20";

const neutralBadgeClass =
  "border shadow-sm bg-card/95 text-card-foreground border-border/80 dark:bg-card/90 dark:text-card-foreground dark:border-border";

export function getLawyerColumns({
  onView,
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
        <Badge variant="outline" className={`font-mono ${neutralBadgeClass}`}>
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
            className={active ? activeBadgeClass : inactiveBadgeClass}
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
              label: "Ver detalle",
              icon: Eye,
              onClick: () => onView?.(row.original),
              disabled: !onView,
            },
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
