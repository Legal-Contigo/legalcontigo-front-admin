"use client";

import type { UseFormReturn, FieldValues, Path } from "react-hook-form";
import {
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

// ─── Generic form constraint ─────────────────────────────────────────────────

interface BasePersonFields {
  name: string;
  second_name?: string | null;
  last_name: string;
  second_last_name?: string | null;
  type: string;
  identification: string;
  code: string;
  phone: string;
  year_of_birth: string;
  gender: string;
  email: string;
  password: string;
  password_confirmation: string;
}

type PersonForm<T extends FieldValues & BasePersonFields> = UseFormReturn<T>;

// ─── Name fields (nombre, segundo nombre, apellido, segundo apellido) ────────

interface NameFieldsProps<T extends FieldValues & BasePersonFields> {
  form: PersonForm<T>;
  namePlaceholder?: string;
  secondNamePlaceholder?: string;
  lastNamePlaceholder?: string;
  secondLastNamePlaceholder?: string;
}

export function NameFieldsGroup<T extends FieldValues & BasePersonFields>({
  form,
  namePlaceholder = "Juan",
  secondNamePlaceholder = "Carlos",
  lastNamePlaceholder = "Pérez",
  secondLastNamePlaceholder = "López",
}: NameFieldsProps<T>) {
  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name={"name" as Path<T>}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre *</FormLabel>
              <FormControl>
                <Input placeholder={namePlaceholder} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={"second_name" as Path<T>}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Segundo nombre</FormLabel>
              <FormControl>
                <Input
                  placeholder={secondNamePlaceholder}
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
          name={"last_name" as Path<T>}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Apellido *</FormLabel>
              <FormControl>
                <Input placeholder={lastNamePlaceholder} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={"second_last_name" as Path<T>}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Segundo apellido</FormLabel>
              <FormControl>
                <Input
                  placeholder={secondLastNamePlaceholder}
                  {...field}
                  value={field.value ?? ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </>
  );
}

// ─── Document fields (tipo, cédula/RIF) ──────────────────────────────────────

export function DocumentFieldsGroup<T extends FieldValues & BasePersonFields>({
  form,
}: { form: PersonForm<T> }) {
  return (
    <div className="grid grid-cols-3 gap-4">
      <FormField
        control={form.control}
        name={"type" as Path<T>}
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
        name={"identification" as Path<T>}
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
  );
}

// ─── Phone fields (código, teléfono) ─────────────────────────────────────────

interface PhoneFieldsProps<T extends FieldValues & BasePersonFields> {
  form: PersonForm<T>;
  /** Extra content rendered after the phone field inside the grid */
  children?: React.ReactNode;
  /** Grid cols override (default 3) */
  cols?: 3 | 4;
}

export function PhoneFieldsGroup<T extends FieldValues & BasePersonFields>({
  form,
  children,
  cols = 3,
}: PhoneFieldsProps<T>) {
  const gridClass = cols === 4 ? "grid grid-cols-4 gap-4" : "grid grid-cols-3 gap-4";
  return (
    <div className={gridClass}>
      <FormField
        control={form.control}
        name={"code" as Path<T>}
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
        name={"phone" as Path<T>}
        render={({ field }) => (
          <FormItem className={children ? undefined : "col-span-2"}>
            <FormLabel>Teléfono *</FormLabel>
            <FormControl>
              <Input placeholder="1234567" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      {children}
    </div>
  );
}

// ─── Personal data fields (fecha nac., género) ──────────────────────────────

export function PersonalDataFieldsGroup<T extends FieldValues & BasePersonFields>({
  form,
}: { form: PersonForm<T> }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <FormField
        control={form.control}
        name={"year_of_birth" as Path<T>}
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
        name={"gender" as Path<T>}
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
  );
}

// ─── Credentials fields (email, password, confirm) ──────────────────────────

export function CredentialsFieldsGroup<T extends FieldValues & BasePersonFields>({
  form,
  emailPlaceholder = "usuario@email.com",
}: { form: PersonForm<T>; emailPlaceholder?: string }) {
  return (
    <>
      <FormField
        control={form.control}
        name={"email" as Path<T>}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Email *</FormLabel>
            <FormControl>
              <Input type="email" placeholder={emailPlaceholder} {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <div className="grid grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name={"password" as Path<T>}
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
          name={"password_confirmation" as Path<T>}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Confirmar Contraseña *</FormLabel>
              <FormControl>
                <Input type="password" placeholder="••••••••" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </>
  );
}
