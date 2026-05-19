"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, ChevronsUpDown, Loader2, UserCheck } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/components/ui/form";
import { Button } from "@/shared/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/shared/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover";
import { Textarea } from "@/shared/components/ui/textarea";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import {
  useApiLawyerOptions,
  type LawyerOption,
} from "@/shared/hooks/use-api-lawyer-options";
import { cn } from "@/shared/lib/utils";

const assignmentFormSchema = z.object({
  lawyerId: z.string().min(1, "Seleccione un abogado."),
  observations: z.string().trim().max(500, "Máximo 500 caracteres."),
});

export type CaseDetailAssignmentFormValues = z.infer<typeof assignmentFormSchema>;

export interface CaseDetailAssignmentSelectedLawyer {
  id: string;
  name: string;
  identification: string;
  isOnDuty: boolean;
}

export interface CaseDetailAssignmentSubmitPayload extends CaseDetailAssignmentFormValues {
  selectedLawyer: CaseDetailAssignmentSelectedLawyer | null;
}

interface CaseDetailAssignmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentLawyerName: string | null;
  initialLawyerId: string;
  isPending?: boolean;
  onSubmit: (values: CaseDetailAssignmentSubmitPayload) => Promise<boolean>;
}

export function CaseDetailAssignmentDialog({
  open,
  onOpenChange,
  currentLawyerName,
  initialLawyerId,
  isPending = false,
  onSubmit,
}: CaseDetailAssignmentDialogProps) {
  const isChange = !!currentLawyerName;
  const [search, setSearch] = React.useState("");
  const [comboboxOpen, setComboboxOpen] = React.useState(false);
  const [selectedLawyer, setSelectedLawyer] = React.useState<CaseDetailAssignmentSelectedLawyer | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);
  const { lawyers, isLoading: lawyersLoading } = useApiLawyerOptions({
    per_page: 20,
    search: debouncedSearch.trim() || undefined,
  });

  const form = useForm<CaseDetailAssignmentFormValues>({
    resolver: zodResolver(assignmentFormSchema),
    defaultValues: {
      lawyerId: initialLawyerId,
      observations: "",
    },
  });

  React.useEffect(() => {
    form.reset({
      lawyerId: initialLawyerId,
      observations: "",
    });
    setSearch("");
    setSelectedLawyer(null);
    setComboboxOpen(false);
  }, [form, initialLawyerId, open]);

  async function handleFormSubmit(values: CaseDetailAssignmentFormValues) {
    const success = await onSubmit({
      ...values,
      selectedLawyer,
    });
    if (success) {
      onOpenChange(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-130">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10 text-info">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle>{isChange ? "Cambiar abogado" : "Asignar abogado"}</DialogTitle>
              <DialogDescription>
                {isChange
                  ? "Actualice la asignación del caso desde un modal contextual."
                  : "Asigne un abogado al caso desde esta vista."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="rounded-lg border border-border/50 bg-muted/30 px-3 py-2.5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Abogado actual</p>
          <p className="mt-1 text-sm font-semibold text-foreground">{currentLawyerName ?? "Sin asignar"}</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="lawyerId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Abogado *</FormLabel>
                  <Popover open={comboboxOpen} onOpenChange={setComboboxOpen}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          type="button"
                          variant="outline"
                          role="combobox"
                          aria-expanded={comboboxOpen}
                          className={cn(
                            "w-full justify-between text-left font-normal",
                            !field.value && "text-muted-foreground",
                          )}
                        >
                          <span className="truncate">
                            {lawyers.find((lawyer) => lawyer.id === field.value)?.name ??
                              selectedLawyer?.name ??
                              (field.value === initialLawyerId ? currentLawyerName : null) ??
                              (lawyersLoading ? "Buscando abogados..." : "Seleccione un abogado")}
                          </span>
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent
                      className="min-w-0 p-0"
                      align="start"
                      style={{ width: "var(--radix-popover-trigger-width)" }}
                    >
                      <Command shouldFilter={false}>
                        <CommandInput
                          placeholder="Buscar abogado por nombre, correo o cédula"
                          value={search}
                          onValueChange={setSearch}
                        />
                        <CommandList>
                          {lawyersLoading ? (
                            <div className="flex items-center gap-2 px-3 py-4 text-sm text-muted-foreground">
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Buscando abogados...
                            </div>
                          ) : null}
                          {!lawyersLoading ? (
                            <CommandEmpty>No se encontraron abogados.</CommandEmpty>
                          ) : null}
                          <CommandGroup>
                            {lawyers.map((lawyer: LawyerOption) => {
                              const description = [
                                lawyer.identification ? `CI: ${lawyer.identification}` : null,
                                lawyer.email || null,
                                lawyer.isOnDuty ? "En guardia" : "Sin guardia",
                              ]
                                .filter(Boolean)
                                .join(" · ");

                              return (
                                <CommandItem
                                  key={lawyer.id}
                                  value={`${lawyer.name} ${lawyer.email} ${lawyer.identification}`}
                                  onSelect={() => {
                                    field.onChange(lawyer.id);
                                    setSelectedLawyer({
                                      id: lawyer.id,
                                      name: lawyer.name,
                                      identification: lawyer.identification,
                                      isOnDuty: lawyer.isOnDuty,
                                    });
                                    setComboboxOpen(false);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "h-4 w-4 shrink-0",
                                      lawyer.id === field.value ? "opacity-100" : "opacity-0",
                                    )}
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="truncate">{lawyer.name}</div>
                                    <div className="truncate text-xs text-muted-foreground">
                                      {description}
                                    </div>
                                  </div>
                                </CommandItem>
                              );
                            })}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  <FormDescription>
                    Escriba para consultar abogados en la API. Los resultados indican si tienen guardia activa.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="observations"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Observaciones</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Notas internas sobre la asignación"
                      rows={4}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending || lawyersLoading} className="bg-petroleo hover:bg-petroleo/90">
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserCheck className="mr-2 h-4 w-4" />}
                {isChange ? "Guardar abogado" : "Asignar abogado"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}