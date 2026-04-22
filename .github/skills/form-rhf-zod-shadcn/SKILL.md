---
name: form-rhf-zod-shadcn
description: Usa esta skill para crear, migrar o revisar formularios con react-hook-form, zod y shadcn/ui en este proyecto Next.js con TypeScript. Activala para altas, ediciones, validaciones, dialogs, formularios en tabs y correcciones donde haya schema, errores de validacion, default values, submit handlers, FormField o FormMessage.
argument-hint: '[componente o modulo] [alta|edicion|revision]'
---

# Form RHF Zod Shadcn

## Cuando usarla

- Formularios nuevos
- Formularios existentes con validacion inconsistente
- Migraciones desde inputs sueltos a `Form`, `FormField` y `FormMessage`
- Revisiones de UX, errores y mutaciones de formularios

## Procedimiento

1. Definir primero el schema Zod y los `defaultValues`.
2. Crear `useForm` con `zodResolver` y tipos inferidos desde el schema.
3. Usar componentes de `@/shared/components/ui/*` y el patron `Form`, `FormField`, `FormItem`, `FormControl`, `FormLabel`, `FormMessage`.
4. Mantener `handleSubmit` o la mutacion separados y simples.
5. Normalizar valores antes de enviar al backend si el dominio lo necesita.
6. Si el formulario consume catalogos o combos remotos, cargar dependencias en paralelo o a traves de hooks reutilizables.
7. Mostrar errores de validacion en UI y no mezclar validaciones duplicadas fuera del schema salvo necesidad clara.
8. Si la mutacion invalida datos remotos, usar la estrategia de revalidacion o invalidacion ya definida por el modulo.

## Reglas del repo

- TypeScript estricto, sin `any`
- Preferir Server Components para traer datos iniciales cuando el flujo lo permita
- Reusar schemas, hooks y componentes ya existentes en `src/features/` o `src/shared/`
- Mantener textos y etiquetas consistentes con el modulo vecino

## Errores a evitar

- `defaultValues` incompletos o inestables
- `setValue` innecesario dentro de `useEffect`
- Validar una vez en Zod y otra vez con condiciones dispersas en la vista
- Inputs no controlados mezclados con `FormField` sin motivo
- Invalidar toda la cache cuando solo cambia un segmento conocido