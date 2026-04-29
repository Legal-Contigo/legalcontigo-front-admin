"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";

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
import { cn } from "@/shared/lib/utils";

export interface InvoiceOptionComboboxOption {
  id: string | number;
  label: string;
  description?: string | null;
  keywords?: string;
}

interface InvoiceOptionComboboxProps {
  options: InvoiceOptionComboboxOption[];
  value?: string | number;
  onSelect: (value: string | number) => void;
  placeholder: string;
  searchPlaceholder: string;
  emptyText: string;
  search?: string;
  onSearchChange?: (value: string) => void;
  isLoading?: boolean;
  loadingText?: string;
  selectedLabel?: string;
}

export function InvoiceOptionCombobox({
  options,
  value,
  onSelect,
  placeholder,
  searchPlaceholder,
  emptyText,
  search,
  onSearchChange,
  isLoading = false,
  loadingText = "Buscando...",
  selectedLabel,
}: InvoiceOptionComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [localSearch, setLocalSearch] = React.useState("");

  const isRemoteSearch = typeof search === "string" && typeof onSearchChange === "function";
  const currentSearch = isRemoteSearch ? search : localSearch;
  const handleSearchChange = isRemoteSearch ? onSearchChange : setLocalSearch;

  const selectedOption = options.find((option) => String(option.id) === String(value));
  const buttonLabel = selectedOption?.label ?? selectedLabel ?? placeholder;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full min-w-0 justify-between text-left font-normal"
        >
          <span className="truncate">{buttonLabel}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="min-w-0 p-0"
        align="start"
        style={{ width: "var(--radix-popover-trigger-width)" }}
      >
        <Command shouldFilter={!isRemoteSearch}>
          <CommandInput
            placeholder={searchPlaceholder}
            value={currentSearch}
            onValueChange={handleSearchChange}
          />
          <CommandList>
            {isLoading ? (
              <div className="flex items-center gap-2 px-3 py-4 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                {loadingText}
              </div>
            ) : null}
            {!isLoading ? <CommandEmpty>{emptyText}</CommandEmpty> : null}
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.id}
                  value={`${option.label} ${option.keywords ?? ""}`}
                  onSelect={() => {
                    onSelect(option.id);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4 shrink-0",
                      String(option.id) === String(value) ? "opacity-100" : "opacity-0",
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate">{option.label}</div>
                    {option.description ? (
                      <div className="truncate text-xs text-muted-foreground">
                        {option.description}
                      </div>
                    ) : null}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}