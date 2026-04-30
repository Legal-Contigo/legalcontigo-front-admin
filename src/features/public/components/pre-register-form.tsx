"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ChevronRight, Loader2, LockKeyhole } from "lucide-react";
import { toast } from "sonner";

import { createLead } from "@/shared/lib/api";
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
import { cn } from "@/shared/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";

const COUNTRY_PHONE_OPTIONS = [
  { value: "+58", label: "Venezuela", shortLabel: "VE +58" },
  { value: "+57", label: "Colombia", shortLabel: "CO +57" },
  { value: "+51", label: "Peru", shortLabel: "PE +51" },
  { value: "+52", label: "Mexico", shortLabel: "MX +52" },
  { value: "+54", label: "Argentina", shortLabel: "AR +54" },
  { value: "+56", label: "Chile", shortLabel: "CL +56" },
  { value: "+34", label: "Espana", shortLabel: "ES +34" },
  { value: "+1", label: "EE. UU. / Canada", shortLabel: "US +1" },
] as const;

const preRegisterSchema = z.object({
  fullName: z.string().trim().min(3, "Por favor ingresa tu nombre completo"),
  email: z.string().trim().email("Correo electrónico inválido"),
  phoneCode: z.string().trim().min(1, "Selecciona un código de país"),
  phoneNumber: z.string()
    .trim()
    .min(7, "Por favor ingresa un teléfono válido")
    .max(15, "El teléfono no puede tener más de 15 dígitos")
    .regex(/^\d+$/, "Ingresa solo números en el teléfono"),
  acceptTerms: z.boolean().refine((val) => val === true, {
    message: "Debes aceptar las políticas y condiciones para continuar",
  }),
});

type PreRegisterFormValues = z.infer<typeof preRegisterSchema>;

function buildPhoneNumber(phoneCode: string, phoneNumber: string) {
  return `${phoneCode} ${phoneNumber.trim()}`.trim();
}

export function PreRegisterForm() {
  const form = useForm<PreRegisterFormValues>({
    resolver: zodResolver(preRegisterSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phoneCode: "+58",
      phoneNumber: "",
      acceptTerms: false,
    },
  });

  const phoneCode = useWatch({ control: form.control, name: "phoneCode" });
  const selectedPhoneOption = COUNTRY_PHONE_OPTIONS.find((option) => option.value === phoneCode);
  const phoneCodeError = form.formState.errors.phoneCode?.message;
  const phoneNumberError = form.formState.errors.phoneNumber?.message;
  const phoneErrorMessage = typeof phoneNumberError === "string"
    ? phoneNumberError
    : typeof phoneCodeError === "string"
      ? phoneCodeError
      : undefined;
  const hasPhoneError = Boolean(phoneErrorMessage);

  async function onSubmit(data: PreRegisterFormValues) {
    try {
      await createLead({
        full_name: data.fullName,
        email: data.email,
        phone: buildPhoneNumber(data.phoneCode, data.phoneNumber),
      });

      toast.success("¡Gracias por registrarte! Te contactaremos pronto.", {
        description: "Tus datos han sido guardados exitosamente.",
      });
      form.reset();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No se pudo completar tu registro en este momento.",
      );
    }
  }

  const isSubmitting = form.formState.isSubmitting;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-gold font-semibold">Nombre y apellido</FormLabel>
              <FormControl>
                <Input placeholder="Ej. Juan Pérez" {...field} className="h-11 border-border bg-background text-foreground placeholder:text-muted-foreground focus:border-gold focus:ring-gold" />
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
              <FormLabel className="text-gold font-semibold">Correo electrónico</FormLabel>
              <FormControl>
                <Input type="email" placeholder="tucorreo@ejemplo.com" {...field} className="h-11 border-border bg-background text-foreground placeholder:text-muted-foreground focus:border-gold focus:ring-gold" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-2">
          <p className="text-gold font-semibold">Teléfono</p>
          <div
            className={cn(
              "flex h-11 items-stretch overflow-hidden rounded-xl border bg-muted/40 shadow-xs transition-all",
              hasPhoneError
                ? "border-destructive/70 ring-2 ring-destructive/15"
                : "border-border/80 focus-within:border-gold-dark focus-within:ring-2 focus-within:ring-gold-dark/20",
            )}
          >
            <FormField
              control={form.control}
              name="phoneCode"
              render={({ field }) => (
                <FormItem className="flex h-full items-stretch space-y-0">
                  <FormLabel className="sr-only">Código de país</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-full w-[7.75rem] shrink-0 rounded-none border-0 bg-transparent px-3.5 text-sm font-medium text-foreground shadow-none focus:ring-0 focus-visible:border-0 focus-visible:ring-0 data-[size=default]:h-full">
                        <SelectValue asChild>
                          <span className="truncate">
                            {selectedPhoneOption?.shortLabel ?? "Código"}
                          </span>
                        </SelectValue>
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent align="start">
                      {COUNTRY_PHONE_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <span className="flex w-full items-center justify-between gap-3">
                            <span>{option.label}</span>
                            <span className="text-xs text-muted-foreground">{option.value}</span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />

            <div className="relative flex flex-1 items-stretch">
              <div className="pointer-events-none absolute inset-y-2.5 left-0 w-px bg-border/70" />
              <FormField
                control={form.control}
                name="phoneNumber"
                render={({ field }) => (
                  <FormItem className="flex flex-1 items-stretch space-y-0">
                    <FormLabel className="sr-only">Número de teléfono</FormLabel>
                    <FormControl>
                      <Input
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        placeholder="4121234567"
                        value={field.value}
                        onChange={(event) => field.onChange(event.target.value.replace(/\D/g, ""))}
                        onBlur={field.onBlur}
                        name={field.name}
                        ref={field.ref}
                        className="h-full w-full rounded-none border-0 bg-transparent px-4 text-sm text-foreground shadow-none focus-visible:border-0 focus-visible:ring-0 placeholder:text-muted-foreground/60"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          </div>
          {phoneErrorMessage ? <p className="px-1 text-sm font-medium text-destructive">{phoneErrorMessage}</p> : null}
        </div>

        <FormField
          control={form.control}
          name="acceptTerms"
          render={({ field }) => (
            <FormItem className="space-y-1.5">
              <div className="flex flex-row items-start space-x-3 space-y-0 rounded-xl border border-border p-3.5 shadow-sm">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                  className="data-[state=checked]:bg-gold data-[state=checked]:text-white mt-1 border-border"
                />
              </FormControl>
              <div className="space-y-1 leading-none text-sm text-muted-foreground">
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
          disabled={isSubmitting}
          className="w-full h-12 text-base font-bold bg-gold-dark hover:bg-gold-dark/85 text-white shadow-lg shadow-gold-dark/20 transition-all group rounded-xl"
        >
          {isSubmitting ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : null}
          Si, quiero afiliarme ya
          <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
        </Button>

        <p className="text-center text-[11px] text-muted-foreground mt-2 flex items-center justify-center gap-1.5">
          <LockKeyhole className="h-3.5 w-3.5 text-gold" />
          Respetamos tu privacidad. Nunca compartiremos tu información.
        </p>
      </form>
    </Form>
  );
}
