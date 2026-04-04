"use client";

import * as React from "react";
import { ChevronDown, RefreshCw } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Textarea } from "@/shared/components/ui/textarea";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/shared/components/ui/collapsible";
import { cn } from "@/shared/lib/utils";
import { CASE_STATUS_OPTIONS } from "@/features/admin/cases/lib/case-api-mappers";

interface CaseDetailStatusProps {
  statusValue: string;
  onStatusChange: (value: string) => void;
  statusObservation: string;
  onObservationChange: (value: string) => void;
  onChangeStatus: () => void;
  isPending: boolean;
}

export function CaseDetailStatus({
  statusValue,
  onStatusChange,
  statusObservation,
  onObservationChange,
  onChangeStatus,
  isPending,
}: CaseDetailStatusProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="rounded-xl border border-border/50 bg-card shadow-sm">
        <CollapsibleTrigger asChild>
          <button className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-muted/30 transition-colors rounded-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-warning/10 text-warning">
                <RefreshCw className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Cambio de estado</p>
                <p className="text-xs text-muted-foreground">Actualizar el estado del caso</p>
              </div>
            </div>
            <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="border-t border-border/50 p-4 space-y-3">
            <Select value={statusValue} onValueChange={onStatusChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecciona un estado" />
              </SelectTrigger>
              <SelectContent>
                {CASE_STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={String(option.value)}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Textarea
              value={statusObservation}
              onChange={(e) => onObservationChange(e.target.value)}
              placeholder="Observación del cambio de estado"
              rows={3}
            />
            <Button
              onClick={onChangeStatus}
              disabled={isPending}
              variant="destructive"
              className="w-full"
            >
              <RefreshCw className="h-4 w-4" />
              Actualizar estado
            </Button>
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
