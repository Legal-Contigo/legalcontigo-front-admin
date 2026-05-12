"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Textarea } from "@/shared/components/ui/textarea";
import { useCreateCaseMutation } from "@/shared/hooks/use-cases";
import { useSubjectsList } from "@/shared/hooks/use-subjects";
import type { ApiSubject } from "@/shared/lib/api/types";

const clientCaseFormSchema = z.object({
  subjectId: z.string().min(1, "Seleccioná una materia"),
  priority: z.enum(["low", "medium", "high"]),
  description: z.string().min(5, "Contanos al menos un resumen breve del caso"),
});

type ClientCaseFormValues = z.infer<typeof clientCaseFormSchema>;

export function ClientCaseCreatePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { data: subjectsResponse, isLoading: subjectsLoading } = useSubjectsList({ remove_pagination: 1 });
  const createCaseMutation = useCreateCaseMutation();

  const subjects = (subjectsResponse?.data ?? []) as ApiSubject[];

  const form = useForm<ClientCaseFormValues>({
    resolver: zodResolver(clientCaseFormSchema),
    defaultValues: {
      subjectId: "",
      priority: "low",
      description: "",
    },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    const clientId = session?.user?.id;

    if (!clientId) {
      toast.error("No pudimos identificar tu cuenta cliente para registrar el caso.");
      return;
    }

    try {
      const response = await createCaseMutation.mutateAsync({
        client_id: clientId,
        subject_id: values.subjectId,
        priority: values.priority,
        description: values.description.trim(),
      });

      toast.success(response.message ?? "Solicitud registrada correctamente");
      router.push(`/client/cases/${response.data.id}`);
    } catch {
      toast.error("No se pudo registrar tu solicitud. Intentá nuevamente.");
    }
  });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="flex items-center gap-3">
        <Button asChild size="icon" variant="ghost">
          <Link href="/client/cases">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Nueva solicitud</h1>
          <p className="text-sm text-muted-foreground">
            Registrá el motivo de la consulta para que el equipo lo reciba y lo
            asigne al abogado correspondiente.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Datos del caso</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={handleSubmit} className="space-y-6">
              <FormField
                control={form.control}
                name="subjectId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Materia</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || undefined}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder={subjectsLoading ? "Cargando materias..." : "Seleccioná una materia"} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {subjects.map((subject) => (
                          <SelectItem key={subject.id} value={String(subject.id)}>
                            {subject.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Elegí el área legal que mejor describe tu consulta.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Urgencia</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Seleccioná prioridad" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="low">Baja</SelectItem>
                        <SelectItem value="medium">Media</SelectItem>
                        <SelectItem value="high">Alta</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Esto ayuda a ordenar el ingreso inicial del caso.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="Contanos qué pasó, qué necesitás resolver y cualquier dato que el abogado deba ver primero."
                        rows={7}
                      />
                    </FormControl>
                    <FormDescription>
                      Cuanto más claro esté el contexto, más rápido se puede
                      canalizar el caso.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                <Button asChild type="button" variant="outline">
                  <Link href="/client/cases">Cancelar</Link>
                </Button>
                <Button type="submit" disabled={createCaseMutation.isPending} className="gap-2 bg-petroleo hover:bg-petroleo/90">
                  {createCaseMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Registrar solicitud
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}