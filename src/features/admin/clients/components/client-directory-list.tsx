"use client";

import * as React from "react";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Badge } from "@/shared/components/ui/badge";
import { cn } from "@/shared/lib/utils";
import type { ApiClient } from "@/shared/lib/api/types";
import {
  getAvatarColor,
  getFullName,
  getInitials,
} from "./client-directory-helpers";

interface ClientSelectionProps {
  selectedClient: ApiClient | null;
  setSelectedClient: (client: ApiClient | null) => void;
}

interface GroupedListViewProps extends ClientSelectionProps {
  groups: Map<string, ApiClient[]>;
  sectionRefs: React.RefObject<Map<string, HTMLDivElement>>;
}

interface FlatListViewProps extends ClientSelectionProps {
  clients: ApiClient[];
}

interface GridViewProps extends ClientSelectionProps {
  clients: ApiClient[];
}

function ClientIdentityBadges({ client }: { client: ApiClient }) {
  return (
    <div className="flex items-center gap-2 shrink-0">
      <Badge variant="outline" className="text-[10px] h-5 px-1.5 font-medium">
        ID {client.id}
      </Badge>
      <Badge variant="outline" className="hidden sm:inline-flex text-[10px] h-5 px-1.5 font-medium">
        {client.type}-{client.identification}
      </Badge>
    </div>
  );
}

function ClientRow({
  client,
  selectedClient,
  setSelectedClient,
}: ClientSelectionProps & { client: ApiClient }) {
  const fullName = getFullName(client);
  const initials = getInitials(client);
  const color = getAvatarColor(fullName);
  const isSelected = selectedClient?.id === client.id;

  return (
    <button
      type="button"
      onClick={() => setSelectedClient(isSelected ? null : client)}
      className={cn(
        "relative flex w-full items-center gap-4 px-4 py-3 text-left transition-colors group",
        isSelected ? "bg-petroleo/5" : "hover:bg-muted/50",
      )}
    >
      <Avatar size="lg">
        <AvatarFallback
          className="text-sm font-bold"
          style={{ backgroundColor: color.bg, color: color.text }}
        >
          {initials}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">{fullName}</p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{client.email}</p>
      </div>
      <ClientIdentityBadges client={client} />
      {isSelected && (
        <div className="absolute bottom-0 left-0 top-0 w-0.75 rounded-r-full bg-petroleo" />
      )}
    </button>
  );
}

export function GroupedListView({
  groups,
  selectedClient,
  setSelectedClient,
  sectionRefs,
}: GroupedListViewProps) {
  return (
    <div className="divide-y divide-border/30">
      {Array.from(groups.entries()).map(([letter, groupClients]) => (
        <div
          key={letter}
          ref={(el) => {
            if (el) sectionRefs.current?.set(letter, el);
          }}
        >
          <div className="sticky top-0 z-5 border-b border-border/20 bg-muted/50 px-4 py-1.5 backdrop-blur-sm">
            <span className="text-sm font-bold text-petroleo">{letter}</span>
          </div>
          {groupClients.map((client) => (
            <ClientRow
              key={client.id}
              client={client}
              selectedClient={selectedClient}
              setSelectedClient={setSelectedClient}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function FlatListView({
  clients,
  selectedClient,
  setSelectedClient,
}: FlatListViewProps) {
  return (
    <div className="divide-y divide-border/30">
      {clients.map((client) => (
        <ClientRow
          key={client.id}
          client={client}
          selectedClient={selectedClient}
          setSelectedClient={setSelectedClient}
        />
      ))}
    </div>
  );
}

export function GridView({
  clients,
  selectedClient,
  setSelectedClient,
}: GridViewProps) {
  return (
    <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {clients.map((client) => {
        const fullName = getFullName(client);
        const initials = getInitials(client);
        const color = getAvatarColor(fullName);
        const isSelected = selectedClient?.id === client.id;

        return (
          <button
            key={client.id}
            type="button"
            onClick={() => setSelectedClient(isSelected ? null : client)}
            className={cn(
              "flex flex-col items-center gap-2 rounded-xl border border-border/40 p-4 text-center transition-all group",
              isSelected
                ? "border-petroleo/30 bg-petroleo/5 shadow-sm"
                : "hover:bg-muted/50 hover:shadow-sm",
            )}
          >
            <div
              className="flex h-14 w-14 items-center justify-center rounded-full text-lg font-bold shadow-sm"
              style={{ backgroundColor: color.bg, color: color.text }}
            >
              {initials}
            </div>
            <div className="min-w-0 w-full">
              <p className="truncate text-sm font-semibold text-foreground">
                {fullName}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                {client.email}
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
                <Badge variant="outline" className="text-[10px] h-5 px-1.5 font-medium">
                  ID {client.id}
                </Badge>
                <Badge variant="outline" className="text-[10px] h-5 px-1.5 font-medium">
                  {client.type}-{client.identification}
                </Badge>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
