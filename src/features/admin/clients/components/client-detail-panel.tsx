"use client";

import * as React from "react";
import Link from "next/link";
import { Mail, Calendar, IdCard, User, X } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import type { ApiClient } from "@/shared/lib/api/types";
import {
  getFullName,
  getInitials,
  getAvatarColor,
  getGenderLabel,
  getDocTypeLabel,
} from "./client-directory-helpers";

// ─── Loading skeleton ─────────────────────────────────────────────────────────

export function DirectorySkeleton() {
  return (
    <div className="space-y-4 p-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-2">
          <Skeleton className="h-11 w-11 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Detail Row ───────────────────────────────────────────────────────────────

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 py-2.5 px-2 rounded-lg hover:bg-muted/40 transition-colors group">
      <div className="text-muted-foreground mt-0.5 group-hover:text-petroleo transition-colors">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm text-foreground truncate">{value}</p>
      </div>
    </div>
  );
}

// ─── Client Detail Panel ──────────────────────────────────────────────────────

interface ClientDetailPanelProps {
  client: ApiClient;
  onClose: () => void;
}

export function ClientDetailPanel({ client, onClose }: ClientDetailPanelProps) {
  const fullName = getFullName(client);
  const initials = getInitials(client);
  const color = getAvatarColor(fullName);

  return (
    <div className="w-full lg:w-80 shrink-0 border-l border-border/50 bg-background overflow-y-auto animate-fade-in absolute inset-0 z-20 lg:relative lg:inset-auto lg:z-auto">
      {/* Header */}
      <div className="relative">
        <div
          className="h-28 rounded-b-[2rem]"
          style={{ backgroundColor: color.bg + "30" }}
        />
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 rounded-full bg-background/80 hover:bg-background shadow-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="absolute left-1/2 -translate-x-1/2 -bottom-10">
          <div
            className="h-20 w-20 rounded-full flex items-center justify-center text-2xl font-bold shadow-lg ring-4 ring-background"
            style={{ backgroundColor: color.bg, color: color.text }}
          >
            {initials}
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="pt-14 px-5 pb-5 text-center">
        <h3 className="text-lg font-bold text-foreground leading-tight">{fullName}</h3>
        <p className="text-sm text-muted-foreground mt-1">{client.email}</p>
        <div className="flex flex-wrap items-center justify-center gap-1.5 mt-3">
          <Badge variant="outline" className="text-[11px] gap-1">
            <IdCard className="h-3 w-3" />
            {client.type}-{client.identification}
          </Badge>
          <Badge variant="outline" className="text-[11px]">
            {getGenderLabel(client.gender)}
          </Badge>
        </div>
      </div>

      {/* Details */}
      <div className="px-5 pb-6 space-y-1">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
          Información de contacto
        </h4>
        <DetailRow icon={<Mail className="h-4 w-4" />} label="Email" value={client.email} />
        <DetailRow
          icon={<IdCard className="h-4 w-4" />}
          label="Documento"
          value={`${getDocTypeLabel(client.type)} · ${client.identification}`}
        />
        <DetailRow
          icon={<Calendar className="h-4 w-4" />}
          label="Fecha de nacimiento"
          value={
            client.year_of_birth
              ? new Date(client.year_of_birth).toLocaleDateString("es-VE", { year: "numeric", month: "long", day: "numeric" })
              : "—"
          }
        />
        <DetailRow
          icon={<Calendar className="h-4 w-4" />}
          label="Registrado"
          value={
            client.created_at
              ? new Date(client.created_at).toLocaleDateString("es-VE", { year: "numeric", month: "long", day: "numeric" })
              : "—"
          }
        />
        {client.last_login && (
          <DetailRow
            icon={<User className="h-4 w-4" />}
            label="Último acceso"
            value={new Date(client.last_login).toLocaleDateString("es-VE", {
              year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
            })}
          />
        )}
      </div>

      {/* Subscription badge */}
      {client.subscription_id && (
        <div className="px-5 pb-5">
          <div className="rounded-lg bg-petroleo/5 p-3">
            <span className="text-xs font-semibold text-petroleo">Suscripción</span>
            <p className="text-sm font-medium text-foreground mt-0.5">ID #{client.subscription_id}</p>
          </div>
        </div>
      )}

      <div className="px-5 pb-6">
        <Button asChild className="w-full bg-petroleo hover:bg-petroleo/90">
          <Link href={`/admin/persons/clients/${client.id}`}>
            Ver detalles
          </Link>
        </Button>
      </div>
    </div>
  );
}
