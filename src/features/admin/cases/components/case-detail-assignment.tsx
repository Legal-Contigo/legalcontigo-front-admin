"use client";

import * as React from "react";
import { ChevronDown, UserCheck } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Textarea } from "@/shared/components/ui/textarea";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/shared/components/ui/collapsible";
import { cn } from "@/shared/lib/utils";

interface LawyerOption {
  id: string;
  name: string;
}

interface CaseDetailAssignmentProps {
  displayedLawyerName: string | null;
  lawyerId: string;
  onLawyerChange: (value: string) => void;
  lawyers: LawyerOption[];
  lawyersLoading: boolean;
  assignObservations: string;
  onObservationsChange: (value: string) => void;
  onAssign: () => void;
  isPending: boolean;
}

export function CaseDetailAssignment({
  displayedLawyerName,
  lawyerId,
  onLawyerChange,
  lawyers,
  lawyersLoading,
  assignObservations,
  onObservationsChange,
  onAssign,
  isPending,
}: CaseDetailAssignmentProps) {
  const [isOpen, setIsOpen] = React.useState(true);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="rounded-xl border border-border/50 bg-card shadow-sm">
        <CollapsibleTrigger asChild>
          <button className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-muted/30 transition-colors rounded-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-info/10 text-info">
                <UserCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Asignación</p>
                <p className="text-xs text-muted-foreground">{displayedLawyerName ?? "Sin asignar"}</p>
              </div>
            </div>
            <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="border-t border-border/50 p-4 space-y-3">
            <div className="rounded-lg bg-muted/40 px-3 py-2.5">
              <p className="text-xs text-muted-foreground">Abogado actual</p>
              <p className="text-sm font-medium text-foreground">{displayedLawyerName ?? "Sin asignar"}</p>
            </div>
            <Select value={lawyerId} onValueChange={onLawyerChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={lawyersLoading ? "Cargando abogados..." : "Selecciona abogado"} />
              </SelectTrigger>
              <SelectContent>
                {lawyers.map((lawyer) => (
                  <SelectItem key={lawyer.id} value={lawyer.id}>
                    {lawyer.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Textarea
              value={assignObservations}
              onChange={(e) => onObservationsChange(e.target.value)}
              placeholder="Observaciones de asignación"
              rows={3}
            />
            <Button
              onClick={onAssign}
              disabled={isPending || !lawyerId}
              className="w-full bg-petroleo hover:bg-petroleo/90 dark:bg-primary dark:hover:bg-primary/90 dark:text-primary-foreground"
            >
              <UserCheck className="h-4 w-4" />
              Asignar abogado
            </Button>
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
