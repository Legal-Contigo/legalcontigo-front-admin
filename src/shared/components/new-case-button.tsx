"use client";

import { Clock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";

export function NewCaseButton() {
  return (
    <Button
      size="sm"
      variant="outline"
      className="border-petroleo/30 text-petroleo hover:bg-petroleo/5 shadow-sm h-8 sm:h-9 text-xs sm:text-sm cursor-not-allowed opacity-70"
      onClick={() =>
        toast.info(
          "Próximamente — La creación de casos desde el panel aún no está disponible.",
        )
      }
    >
      <Clock className="mr-1 h-3.5 w-3.5" />
      <span className="hidden sm:inline">Nuevo Caso</span>
      <span className="sm:hidden">Nuevo</span>
    </Button>
  );
}
