"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Separator } from "@/shared/components/ui/separator";
import { IconUser, IconMail, IconPhone } from "@tabler/icons-react";
import type { Case } from "@/shared/lib/types";

interface CaseClientInfoCardProps {
  caseData: Case;
}

export function CaseClientInfoCard({ caseData }: CaseClientInfoCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Información del Cliente</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <InfoRow icon={<IconUser className="h-5 w-5 text-primary" />} label="Nombre" value={caseData.clientName} />
          <InfoRow icon={<IconMail className="h-5 w-5 text-primary" />} label="Email" value={caseData.clientEmail} />
          <InfoRow icon={<IconPhone className="h-5 w-5 text-primary" />} label="Teléfono" value={caseData.clientPhone} />
        </div>
        <Separator />
        <div>
          <h4 className="font-medium mb-2">Descripción del caso</h4>
          <p className="text-muted-foreground">{caseData.description}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
        {icon}
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );
}
