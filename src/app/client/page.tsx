import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";

export default function ClientHomePage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Portal del cliente</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>
            El acceso por rol para clientes ya quedó segmentado en frontend.
          </p>
          <p>
            Este espacio queda preparado como base para las próximas vistas del
            cliente sin mezclarlo con administración ni con abogado.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}