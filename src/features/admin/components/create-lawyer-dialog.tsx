"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/components/ui/form";
import { Input } from "@/shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Button } from "@/shared/components/ui/button";
import { Loader2 } from "lucide-react";
import { useSubjects, useCodePhones } from "@/shared/hooks/use-catalogs";
import { useAvailabilities } from "@/shared/hooks/use-availabilities";
import { Checkbox } from "@/shared/components/ui/checkbox";

// ─── Schema ───────────────────────────────────────────────────────────────────

const lawyerFormSchema = z
  .object({
    name: z.string().min(2, "Nombre requerido"),
    second_name: z.string().optional().nullable(),
    last_name: z.string().min(2, "Apellido requerido"),
    second_last_name: z.string().optional().nullable(),
    type: z.enum(["V", "E", "J", "G", "P"]),
    identification: z.string().min(3, "Cédula requerida"),
    code: z.string().min(3, "Código de teléfono requerido"),
    phone: z.string().min(7, "Teléfono requerido"),
    year_of_birth: z.string().min(1, "Fecha de nacimiento requerida"),
    code_inpre: z.string().min(1, "Código INPRE requerido"),
    gender: z.enum(["M", "F", "O"]),
    email: z.string().email("Email inválido"),
    password: z.string().min(8, "Mínimo 8 caracteres"),
    password_confirmation: z.string().min(8, "Confirme la contraseña"),
    address: z.string().optional().nullable(),
    availabilities: z.array(z.number()).min(1, "Seleccione al menos una disponibilidad"),
    subjects: z.array(z.number()).min(1, "Seleccione al menos una materia"),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Las contraseñas no coinciden",
    path: ["password_confirmation"],
  });

type LawyerFormValues = z.infer<typeof lawyerFormSchema>;

interface CreateLawyerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: LawyerFormValues) => void;
  isLoading?: boolean;
}

export function CreateLawyerDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
}: CreateLawyerDialogProps) {
  const { data: subjectsData } = useSubjects({ remove_pagination: true });
  const { data: availabilitiesData } = useAvailabilities();

  const subjects = Array.isArray(subjectsData)
    ? subjectsData
    : subjectsData?.data ?? [];
  const availabilities = availabilitiesData?.data ?? [];

  const form = useForm<LawyerFormValues>({
    resolver: zodResolver(lawyerFormSchema),
    defaultValues: {
      name: "",
      second_name: "",
      last_name: "",
      second_last_name: "",
      type: "V",
      identification: "",
      code: "0412",
      phone: "",
      year_of_birth: "",
      code_inpre: "",
      gender: "M",
      email: "",
      password: "",
      password_confirmation: "",
      address: "",
      availabilities: [],
      subjects: [],
    },
  });

  React.useEffect(() => {
    if (!open) form.reset();
  }, [open, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[650px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nuevo Abogado</DialogTitle>
          <DialogDescription>
            Registre un nuevo abogado asociado en la plataforma.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4"
          >
            {/* Nombre */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre *</FormLabel>
                    <FormControl>
                      <Input placeholder="María" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="second_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Segundo nombre</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="José"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="last_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Apellido *</FormLabel>
                    <FormControl>
                      <Input placeholder="González" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="second_last_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Segundo apellido</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ramírez"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Documento */}
            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo Doc. *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Tipo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="V">V</SelectItem>
                        <SelectItem value="E">E</SelectItem>
                        <SelectItem value="J">J</SelectItem>
                        <SelectItem value="G">G</SelectItem>
                        <SelectItem value="P">P</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="identification"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Cédula / RIF *</FormLabel>
                    <FormControl>
                      <Input placeholder="12345678" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Teléfono + INPRE */}
            <div className="grid grid-cols-4 gap-4">
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Código *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="0412">0412</SelectItem>
                        <SelectItem value="0414">0414</SelectItem>
                        <SelectItem value="0416">0416</SelectItem>
                        <SelectItem value="0424">0424</SelectItem>
                        <SelectItem value="0426">0426</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Teléfono *</FormLabel>
                    <FormControl>
                      <Input placeholder="1234567" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="code_inpre"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Código INPRE *</FormLabel>
                    <FormControl>
                      <Input placeholder="INPRE-12345" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Datos personales */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="year_of_birth"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha de Nac. *</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Género *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="M">Masculino</SelectItem>
                        <SelectItem value="F">Femenino</SelectItem>
                        <SelectItem value="O">Otro</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Dirección */}
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dirección</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Av. Libertador, Caracas"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Materias */}
            <FormField
              control={form.control}
              name="subjects"
              render={() => (
                <FormItem>
                  <FormLabel>Materias de especialidad *</FormLabel>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {subjects.map((subject) => (
                      <FormField
                        key={subject.id}
                        control={form.control}
                        name="subjects"
                        render={({ field }) => (
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(Number(subject.id))}
                                onCheckedChange={(checked) => {
                                  const val = Number(subject.id);
                                  field.onChange(
                                    checked
                                      ? [...field.value, val]
                                      : field.value.filter((v: number) => v !== val),
                                  );
                                }}
                              />
                            </FormControl>
                            <FormLabel className="text-sm font-normal cursor-pointer">
                              {subject.name}
                            </FormLabel>
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Disponibilidades */}
            <FormField
              control={form.control}
              name="availabilities"
              render={() => (
                <FormItem>
                  <FormLabel>Horarios disponibles *</FormLabel>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {availabilities.map((avail) => (
                      <FormField
                        key={avail.id}
                        control={form.control}
                        name="availabilities"
                        render={({ field }) => (
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(Number(avail.id))}
                                onCheckedChange={(checked) => {
                                  const val = Number(avail.id);
                                  field.onChange(
                                    checked
                                      ? [...field.value, val]
                                      : field.value.filter((v: number) => v !== val),
                                  );
                                }}
                              />
                            </FormControl>
                            <FormLabel className="text-sm font-normal cursor-pointer">
                              {avail.name} ({avail.since} - {avail.until})
                            </FormLabel>
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Credenciales */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email *</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="abogado@email.com"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contraseña *</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password_confirmation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirmar *</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-petroleo hover:bg-petroleo/90"
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Crear Abogado
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
