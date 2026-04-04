"use client";

import * as React from "react";
import { ChevronDown, Save } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Textarea } from "@/shared/components/ui/textarea";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/shared/components/ui/collapsible";
import { cn } from "@/shared/lib/utils";
import type { ApiSubject } from "@/shared/lib/api/types";
import type { Priority } from "@/shared/lib/types";

interface CaseDetailSettingsProps {
  subjectId: string;
  onSubjectChange: (value: string) => void;
  subjects: ApiSubject[];
  priority: Priority;
  onPriorityChange: (value: Priority) => void;
  description: string;
  onDescriptionChange: (value: string) => void;
  onSave: () => void;
  isPending: boolean;
}

export function CaseDetailSettings({
  subjectId,
  onSubjectChange,
  subjects,
  priority,
  onPriorityChange,
  description,
  onDescriptionChange,
  onSave,
  isPending,
}: CaseDetailSettingsProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="rounded-xl border border-border/50 bg-card shadow-sm">
        <CollapsibleTrigger asChild>
          <button className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-muted/30 transition-colors rounded-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-petroleo/10 text-petroleo dark:bg-primary/15 dark:text-primary">
                <Save className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Ajustes del caso</p>
                <p className="text-xs text-muted-foreground">Materia, prioridad y descripción</p>
              </div>
            </div>
            <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="border-t border-border/50 p-4 space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <p className="text-sm font-medium">Materia</p>
                <Select value={subjectId} onValueChange={onSubjectChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecciona materia" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((subject) => (
                      <SelectItem key={subject.id} value={String(subject.id)}>
                        {subject.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Prioridad</p>
                <Select value={priority} onValueChange={(v) => onPriorityChange(v as Priority)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="baja">Baja</SelectItem>
                    <SelectItem value="media">Media</SelectItem>
                    <SelectItem value="alta">Alta</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">Descripción</p>
              <Textarea value={description} onChange={(e) => onDescriptionChange(e.target.value)} rows={4} />
            </div>
            <Button onClick={onSave} disabled={isPending} className="bg-petroleo hover:bg-petroleo/90 dark:bg-primary dark:hover:bg-primary/90 dark:text-primary-foreground">
              <Save className="h-4 w-4" />
              Guardar ajustes
            </Button>
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
