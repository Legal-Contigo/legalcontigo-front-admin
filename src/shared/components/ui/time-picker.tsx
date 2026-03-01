"use client";

import * as React from "react";
import { Clock } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";

interface TimePickerProps {
  value?: string; // "HH:mm"
  onChange: (time: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  minuteStep?: number;
}

const HOURS = Array.from({ length: 24 }, (_, i) =>
  i.toString().padStart(2, "0"),
);

function getMinutes(step: number) {
  return Array.from({ length: Math.floor(60 / step) }, (_, i) =>
    (i * step).toString().padStart(2, "0"),
  );
}

export function TimePicker({
  value,
  onChange,
  disabled = false,
  className,
  minuteStep = 15,
}: TimePickerProps) {
  const [hour, minute] = React.useMemo(() => {
    if (!value) return ["", ""];
    const parts = value.split(":");
    return [parts[0] ?? "", parts[1] ?? ""];
  }, [value]);

  const minutes = React.useMemo(() => getMinutes(minuteStep), [minuteStep]);

  function handleHourChange(h: string) {
    const m = minute || "00";
    onChange(`${h}:${m}`);
  }

  function handleMinuteChange(m: string) {
    const h = hour || "00";
    onChange(`${h}:${m}`);
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
      <Select
        value={hour}
        onValueChange={handleHourChange}
        disabled={disabled}
      >
        <SelectTrigger className="w-[70px]">
          <SelectValue placeholder="HH" />
        </SelectTrigger>
        <SelectContent className="max-h-[200px]">
          {HOURS.map((h) => (
            <SelectItem key={h} value={h}>
              {h}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <span className="text-muted-foreground font-medium">:</span>
      <Select
        value={minute}
        onValueChange={handleMinuteChange}
        disabled={disabled}
      >
        <SelectTrigger className="w-[70px]">
          <SelectValue placeholder="mm" />
        </SelectTrigger>
        <SelectContent>
          {minutes.map((m) => (
            <SelectItem key={m} value={m}>
              {m}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
