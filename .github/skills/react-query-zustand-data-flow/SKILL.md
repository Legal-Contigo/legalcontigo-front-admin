---
name: react-query-zustand-data-flow
description: Usa esta skill para decidir entre TanStack Query y Zustand, crear hooks de datos, revisar query keys, invalidaciones, persistencia de estado y flujo de server state en este proyecto Next.js. Activa esta skill para tablas, filtros, catalogos, caches, stores globales, mutate, revalidacion y sincronizacion entre vistas.
argument-hint: '[hook, store o modulo] [problema de datos]'
---

# React Query Zustand Data Flow

## Cuando usarla

- Crear hooks de datos
- Revisar si algo debe vivir en React Query o Zustand
- Corregir re-fetches, datos stale o estado duplicado
- Estandarizar tablas con filtros, paginacion o catalogos

## Regla de decision

- Usar TanStack Query para server state, lectura remota, cache e invalidacion
- Usar Zustand para estado global de UI o coordinacion entre componentes hermanos o layouts
- Evitar duplicar en Zustand datos que React Query ya resuelve bien

## Procedimiento

1. Identificar si el dato es remoto, local global o derivado.
2. Si es remoto, preferir un hook pequeno y consistente en `src/shared/hooks/` o en la feature correspondiente.
3. Centralizar query keys en `src/shared/lib/query-keys.ts` cuando la entidad ya este modelada ahi.
4. Mantener stores Zustand minimas y enfocadas en coordinacion de UI.
5. No mezclar transformaciones pesadas dentro de la store si pueden derivarse en render o en un helper.
6. Para multiples endpoints independientes, dispararlos en paralelo.
7. Si un request depende de filtros, asegurar que la query key contenga todos los campos que afectan el resultado.
8. Despues de una mutacion, invalidar solo las queries necesarias o rehidratar la vista de forma localizada.
9. Si un Server Component resuelve mejor el caso, no agregar React Query por costumbre.

## Senales de mal diseno

- Un store guarda respuestas enteras de API sin necesidad
- Un componente tiene `useEffect` para copiar props a estado local y luego a store
- La query key omite parte del payload real
- Se usa Zustand para resolver un problema que era solo de derivacion o sincronizacion local

## Resultado esperado

- Hooks faciles de probar
- Invalidacion clara
- Menos duplicacion de estado
- Menos bugs por stale data