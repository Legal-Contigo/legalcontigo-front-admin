"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { IconBrandWhatsapp } from "@tabler/icons-react";

import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import type { ApiLead } from "@/shared/lib/api/types";

function formatDate(value: string | null): string {
  if (!value) return "Sin fecha";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("es-VE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getWhatsappHref(phone: string | null): string | null {
  if (!phone) return null;

  const sanitizedPhone = phone.replace(/[^0-9]/g, "");

  if (!sanitizedPhone) return null;

  return `https://wa.me/${sanitizedPhone}`;
}

export function getLeadColumns(): ColumnDef<ApiLead>[] {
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
      accessorKey: "full_name",
      header: "Lead",
      cell: ({ row }) => (
        <div className="space-y-0.5">
          <p className="font-medium text-foreground">{row.original.full_name}</p>
          <p className="text-xs text-muted-foreground">{row.original.email ?? "Sin correo"}</p>
        </div>
      ),
    },
    {
      accessorKey: "phone",
      header: "Teléfono",
      cell: ({ row }) => row.original.phone ?? "Sin teléfono",
    },
    {
      accessorKey: "created_at",
      header: "Creado",
      cell: ({ row }) => formatDate(row.original.created_at),
    },
    {
      id: "whatsapp",
      header: "WS",
      cell: ({ row }) => {
        const whatsappHref = getWhatsappHref(row.original.phone);

        if (!whatsappHref) {
          return <span className="text-xs text-muted-foreground">Sin número</span>;
        }

        return (
          <div className="flex justify-end">
            <Button asChild variant="outline" size="sm" className="h-8 gap-2">
              <Link
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                aria-label={`Abrir WhatsApp de ${row.original.full_name}`}
              >
                <IconBrandWhatsapp className="h-4 w-4 text-green-500" />
                WS
              </Link>
            </Button>
          </div>
        );
      },
      meta: {
        className: "w-[120px] text-right",
      },
    },
  ];
}
