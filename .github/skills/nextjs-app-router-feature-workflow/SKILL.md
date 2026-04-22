---
name: nextjs-app-router-feature-workflow
description: Usa esta skill para crear, modificar o revisar features, paginas, layouts, loading, error y not-found en este proyecto Next.js 16 con App Router y TypeScript. Activa esta skill para CRUDs, pantallas nuevas, refactors de modulos y tareas donde haya que respetar Server Components, src/app, src/features, src/shared y la capa shared/lib/api.
argument-hint: '[ruta o feature] [tarea]'
---

# Next.js App Router Feature Workflow

## Cuando usarla

- Crear una pantalla o feature nueva
- Corregir una ruta en `src/app/`
- Mover logica desde rutas hacia `src/features/`
- Revisar consistencia de imports, estructura y patrones del repo

## Procedimiento

1. Revisar primero si ya existe una feature similar en `src/features/` o un componente reutilizable en `src/shared/`.
2. Mantener las rutas de `src/app/` delgadas. La logica de negocio y los componentes de dominio deben vivir en `src/features/` o `src/shared/`.
3. Usar Server Components por defecto y empujar `"use client"` lo mas abajo posible.
4. Hacer fetch desde componentes de servidor o desde la capa `src/shared/lib/api/`. No llamar Route Handlers desde Server Components.
5. Si la tarea crea o modifica formularios, aplicar la skill `form-rhf-zod-shadcn`.
6. Si la tarea toca estado o fetching client-side, aplicar la skill `react-query-zustand-data-flow`.
7. Evitar waterfalls. Para operaciones independientes usar `Promise.all()`.
8. Respetar la separacion funcional entre rutas `admin`, `lawyer` y `login`.
9. Cuando un segmento lo amerite, crear o mantener `loading.tsx`, `error.tsx` y `not-found.tsx` coherentes con el modulo.

## Checklist del repo

- `src/app/` define rutas, layouts y boundaries
- `src/features/<dominio>/` concentra logica y componentes de dominio
- `src/shared/components/` para piezas reutilizables
- `src/shared/lib/api/` para clientes API y acceso al backend
- `src/shared/hooks/` para hooks compartidos o de integracion

## Reglas criticas

- No meter logica de negocio en `src/app/`
- No hacer fetch client-side si un Server Component resuelve mejor el caso
- No hardcodear URLs o secretos
- No romper las convenciones de `AGENTS.md` y `docs/flujograma.md`