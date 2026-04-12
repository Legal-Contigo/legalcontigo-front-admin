"use client";

import * as React from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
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

import type { ExistingPaymentOption } from "./invoice-create-schema";

interface ExistingPaymentComboboxProps {
  payments: ExistingPaymentOption[];
  value?: number;
  onSelect: (paymentId: number) => void;
  search: string;
  onSearchChange: (value: string) => void;
  isLoading?: boolean;
}

function formatPaymentDate(value: string | null) {
  if (!value) return "sin fecha";

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;

  return format(parsed, "dd MMM yyyy", { locale: es });
}

function getPaymentLabel(payment: ExistingPaymentOption) {
  const reference = payment.reference?.trim() || "Sin referencia";
  return `${reference} · ${formatPaymentDate(payment.date_payment)}`;
}

export function ExistingPaymentCombobox({
  payments,
  value,
  onSelect,
  search,
  onSearchChange,
  isLoading = false,
}: ExistingPaymentComboboxProps) {
  const [open, setOpen] = React.useState(false);

  const selectedPayment = payments.find((payment) => payment.id === value);
  const buttonLabel = selectedPayment
    ? getPaymentLabel(selectedPayment)
    : search.trim()
      ? "Seleccionar pago..."
      : "Últimos 10 pagos";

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
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Buscar referencia o descripción..."
            value={search}
            onValueChange={onSearchChange}
          />
          <CommandList>
            {isLoading ? (
              <div className="flex items-center gap-2 px-3 py-4 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Buscando pagos...
              </div>
            ) : null}
            {!isLoading ? (
              <CommandEmpty>
                {search.trim()
                  ? "No se encontraron pagos con esa búsqueda."
                  : "No hay pagos recientes disponibles."}
              </CommandEmpty>
            ) : null}
            <CommandGroup>
              {payments.map((payment) => (
                <CommandItem
                  key={payment.id}
                  value={`${payment.reference ?? ""} ${payment.date_payment ?? ""} ${payment.description ?? ""}`}
                  onSelect={() => {
                    onSelect(payment.id);
                    setOpen(false);
                  }}
                  className="items-start"
                >
                  <Check
                    className={cn(
                      "mt-0.5 h-4 w-4 shrink-0",
                      payment.id === value ? "opacity-100" : "opacity-0",
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{getPaymentLabel(payment)}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {[payment.payment_method, payment.account, payment.description]
                        .filter(Boolean)
                        .join(" · ") || "Sin detalles adicionales"}
                    </div>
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