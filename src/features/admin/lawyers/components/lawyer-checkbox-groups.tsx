"use client";

import type { UseFormReturn } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/components/ui/form";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { BookOpen, Clock } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SubjectItem {
  id: string | number;
  name: string;
}

interface AvailabilityItem {
  id: string | number;
  name: string;
  since: string;
  until: string;
}

interface CheckboxListSectionProps {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}

function CheckboxListSection({ icon: Icon, title, children }: CheckboxListSectionProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <Icon className="h-4 w-4" />
        {title}
      </div>
      {children}
    </div>
  );
}

// ─── Subjects Checkbox Group ──────────────────────────────────────────────────

interface SubjectsCheckboxGroupProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  form: UseFormReturn<any>;
  subjects: SubjectItem[];
}

export function SubjectsCheckboxGroup({ form, subjects }: SubjectsCheckboxGroupProps) {
  return (
    <CheckboxListSection icon={BookOpen} title="Materias de especialidad *">
      <FormField
        control={form.control}
        name="subjects"
        render={() => (
          <FormItem>
            <div className="grid grid-cols-3 gap-2 rounded-lg border border-border/60 bg-muted/30 p-3">
              {subjects.map((subject) => (
                <FormField
                  key={subject.id}
                  control={form.control}
                  name="subjects"
                  render={({ field }) => (
                    <FormItem className="flex items-center space-x-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value?.includes(Number(subject.id))}
                          onCheckedChange={(checked) => {
                            const val = Number(subject.id);
                            field.onChange(
                              checked
                                ? [...field.value, val]
                                : field.value.filter((v: number) => v !== val),
                            );
                          }}
                        />
                      </FormControl>
                      <FormLabel className="text-sm font-normal cursor-pointer">
                        {subject.name}
                      </FormLabel>
                    </FormItem>
                  )}
                />
              ))}
            </div>
            <FormMessage />
          </FormItem>
        )}
      />
    </CheckboxListSection>
  );
}

// ─── Availabilities Checkbox Group ────────────────────────────────────────────

interface AvailabilitiesCheckboxGroupProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  form: UseFormReturn<any>;
  availabilities: AvailabilityItem[];
}

export function AvailabilitiesCheckboxGroup({
  form,
  availabilities,
}: AvailabilitiesCheckboxGroupProps) {
  return (
    <CheckboxListSection icon={Clock} title="Horarios disponibles *">
      <FormField
        control={form.control}
        name="availabilities"
        render={() => (
          <FormItem>
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-border/60 bg-muted/30 p-3">
              {availabilities.map((avail) => (
                <FormField
                  key={avail.id}
                  control={form.control}
                  name="availabilities"
                  render={({ field }) => (
                    <FormItem className="flex items-center space-x-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value?.includes(Number(avail.id))}
                          onCheckedChange={(checked) => {
                            const val = Number(avail.id);
                            field.onChange(
                              checked
                                ? [...field.value, val]
                                : field.value.filter((v: number) => v !== val),
                            );
                          }}
                        />
                      </FormControl>
                      <FormLabel className="text-sm font-normal cursor-pointer">
                        {avail.name} ({avail.since} - {avail.until})
                      </FormLabel>
                    </FormItem>
                  )}
                />
              ))}
            </div>
            <FormMessage />
          </FormItem>
        )}
      />
    </CheckboxListSection>
  );
}
