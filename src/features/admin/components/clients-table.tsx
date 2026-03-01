"use client";

import * as React from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { MoreHorizontal, Pencil } from "lucide-react";
import type { ApiClient } from "@/shared/lib/api/types";

// ─── Columnas de la tabla ─────────────────────────────────────────────────────

export const clientColumns: ColumnDef<ApiClient>[] = [
  {
    accessorKey: "name",
    header: "Nombre",
    cell: ({ row }) => {
      const c = row.original;
      const fullName = [c.name, c.second_name, c.last_name, c.second_last_name]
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
    accessorKey: "gender",
    header: "Género",
    meta: { className: "hidden lg:table-cell" },
    cell: ({ row }) => {
      const genderMap: Record<string, string> = {
        M: "Masculino",
        F: "Femenino",
        O: "Otro",
      };
      return (
        <Badge variant="outline">
          {genderMap[row.original.gender] ?? row.original.gender}
        </Badge>
      );
    },
  },
  {
    accessorKey: "year_of_birth",
    header: "Año de Nac.",
    meta: { className: "hidden lg:table-cell" },
    cell: ({ row }) => {
      const date = row.original.year_of_birth;
      if (!date) return "—";
      return new Date(date).toLocaleDateString("es-VE", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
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
          <DropdownMenuItem>
            <Pencil className="mr-2 h-4 w-4" />
            Editar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];
