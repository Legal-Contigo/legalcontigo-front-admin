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
import type { ApiAdminUser } from "@/shared/lib/api/types";

interface UserColumnsOptions {
  onEdit?: (user: ApiAdminUser) => void;
  onDelete?: (user: ApiAdminUser) => void;
}

export function getUserColumns({
  onEdit,
  onDelete,
}: UserColumnsOptions = {}): ColumnDef<ApiAdminUser>[] {
  return [
    {
      accessorKey: "name",
      header: "Nombre",
      cell: ({ row }) => {
        const u = row.original;
        const fullName = [u.name, u.second_name, u.last_name, u.second_last_name]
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
      accessorKey: "is_active",
      header: "Estado",
      cell: ({ row }) => {
        const active = row.original.is_active;
        const isActive = active === true || active === "1" || String(active) === "1";
        return (
          <Badge
            variant="outline"
            className={
              isActive
                ? "bg-green-500/10 text-green-700 border-green-200"
                : "bg-red-500/10 text-red-700 border-red-200"
            }
          >
            {isActive ? "Activo" : "Inactivo"}
          </Badge>
        );
      },
    },
    {
      accessorKey: "address",
      header: "Dirección",
      meta: { className: "hidden lg:table-cell" },
      cell: ({ row }) => {
        const addr = row.original.address;
        return addr ? (
          <span className="max-w-48 truncate block text-muted-foreground">{addr}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        );
      },
    },
    {
      accessorKey: "gender",
      header: "Género",
      meta: { className: "hidden lg:table-cell" },
      cell: ({ row }) => {
        const genderMap: Record<string, string> = {
          M: "Masculino",
          F: "Femenino",
          O: "Otro",
        };
        return genderMap[row.original.gender] ?? row.original.gender;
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
