"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { handleFormSubmitError } from "@/shared/lib/forms";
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
import { PortalHeroBanner } from "@/features/shared/components";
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
  subjectId: z.string().min(1, "Seleccione una materia"),
  description: z.string().min(5, "Describa al menos un resumen breve del caso"),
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
        description: values.description.trim(),
      });

      toast.success(response.message ?? "Solicitud registrada correctamente");
      router.push(`/client/cases/${response.data.id}`);
    } catch (error) {
      handleFormSubmitError(error, form, {
        defaultMessage: "No se pudo registrar su solicitud. Intente nuevamente.",
        customFieldMap: {
          subject_id: "subjectId",
        },
      });
    }
  });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <PortalHeroBanner
        eyebrow="Cliente"
        title="Nueva solicitud legal"
        description="Registre el motivo de la consulta para que el equipo la reciba, la clasifique y la asigne al abogado correspondiente."
        backHref="/client/cases"
        backLabel="Volver a casos"
        badge={<ArrowLeft className="hidden" />}
      />

      <Card className="rounded-3xl border border-border/70 shadow-sm">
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
                    <Select onValueChange={field.onChange} value={field.value ?? ""}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder={subjectsLoading ? "Cargando materias..." : "Seleccione una materia"} />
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
                      Seleccione el área legal que mejor describe la consulta.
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
                        placeholder="Describa qué ocurrió, qué necesita resolver y cualquier dato que el abogado deba revisar primero."
                        rows={7}
                      />
                    </FormControl>
                    <FormDescription>
                      Cuanto más claro sea el contexto, más rápido se podrá canalizar el caso.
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