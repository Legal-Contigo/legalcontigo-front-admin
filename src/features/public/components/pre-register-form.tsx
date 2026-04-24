"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ChevronRight, LockKeyhole } from "lucide-react";
import { toast } from "sonner";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/components/ui/form";
import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";
import { Checkbox } from "@/shared/components/ui/checkbox";

const preRegisterSchema = z.object({
  fullName: z.string().min(3, "Por favor ingresa tu nombre completo"),
  email: z.string().email("Correo electrónico inválido"),
  phone: z.string().min(10, "Por favor ingresa un teléfono válido"),
  acceptTerms: z.boolean().refine((val) => val === true, {
    message: "Debes aceptar las políticas y condiciones para continuar",
  }),
});

type PreRegisterFormValues = z.infer<typeof preRegisterSchema>;

export function PreRegisterForm() {
  const form = useForm<PreRegisterFormValues>({
    resolver: zodResolver(preRegisterSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      acceptTerms: false,
    },
  });

  function onSubmit(data: PreRegisterFormValues) {
    // Por los momentos no está conectado a ningún backend
    console.log("Registrado:", data);
    toast.success("¡Gracias por registrarte! Te contactaremos pronto.", {
      description: "Tus datos han sido guardados exitosamente.",
    });
    form.reset();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-petroleo font-semibold">Nombre y apellido</FormLabel>
              <FormControl>
                <Input placeholder="Ej. Juan Pérez" {...field} className="h-11 border-gray-300 focus:border-petroleo focus:ring-petroleo" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-petroleo font-semibold">Correo electrónico</FormLabel>
              <FormControl>
                <Input type="email" placeholder="tucorreo@ejemplo.com" {...field} className="h-11 border-gray-300 focus:border-petroleo focus:ring-petroleo" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-petroleo font-semibold">Teléfono</FormLabel>
              <FormControl>
                <Input type="tel" placeholder="+58 412 123 4567" {...field} className="h-11 border-gray-300 focus:border-petroleo focus:ring-petroleo" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="acceptTerms"
          render={({ field }) => (
            <FormItem className="space-y-1.5">
              <div className="flex flex-row items-start space-x-3 space-y-0 rounded-xl border border-gray-200 p-3.5 shadow-sm">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                  className="data-[state=checked]:bg-petroleo data-[state=checked]:text-white mt-1 border-gray-300"
                />
              </FormControl>
              <div className="space-y-1 leading-none text-sm text-gray-600">
                <FormLabel className="font-normal cursor-pointer text-sm leading-snug">
                  Acepto que Escritorio Legal Contigo S.C me contacte y envíe la información, además acepto sus políticas y condiciones de uso.
                </FormLabel>
              </div>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button 
          type="submit" 
          className="w-full h-12 text-base font-bold bg-gold-dark hover:bg-gold-dark/85 text-white shadow-lg shadow-gold-dark/20 transition-all group rounded-xl"
        >
          Si, quiero afiliarme ya
          <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
        </Button>

        <p className="text-center text-[11px] text-gray-500 mt-2 flex items-center justify-center gap-1.5">
          <LockKeyhole className="h-3.5 w-3.5 text-petroleo" />
          Respetamos tu privacidad. Nunca compartiremos tu información.
        </p>
      </form>
    </Form>
  );
}
