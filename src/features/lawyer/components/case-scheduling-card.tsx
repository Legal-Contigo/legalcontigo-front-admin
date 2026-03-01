"use client";

import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Calendar } from "@/shared/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover";
import { IconBrandWhatsapp, IconCalendar } from "@tabler/icons-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { Case } from "@/shared/lib/types";

interface CaseSchedulingCardProps {
  caseData: Case;
  scheduledDate: Date | undefined;
  onScheduledDateChange: (date: Date | undefined) => void;
  onScheduleCall: () => void;
  whatsappLink: string;
}

export function CaseSchedulingCard({
  caseData,
  scheduledDate,
  onScheduledDateChange,
  onScheduleCall,
  whatsappLink,
}: CaseSchedulingCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Agendar</CardTitle>
        <CardDescription>Coordina la comunicación con el cliente</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" className="gap-2" asChild>
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
              <IconBrandWhatsapp className="h-5 w-5 text-green-500" />
              Contactar por WhatsApp
            </a>
          </Button>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="gap-2">
                <IconCalendar className="h-5 w-5" />
                {scheduledDate
                  ? format(scheduledDate, "dd MMM yyyy", { locale: es })
                  : "Agendar Llamada"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={scheduledDate}
                onSelect={onScheduledDateChange}
                initialFocus
              />
              <div className="p-3 border-t">
                <Button size="sm" className="w-full" onClick={onScheduleCall} disabled={!scheduledDate}>
                  Confirmar
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {caseData.scheduledCallAt && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300">
            <IconCalendar className="h-5 w-5" />
            <span>
              Llamada agendada para:{" "}
              <strong>
                {format(caseData.scheduledCallAt, "dd 'de' MMMM 'a las' HH:mm", { locale: es })}
              </strong>
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
