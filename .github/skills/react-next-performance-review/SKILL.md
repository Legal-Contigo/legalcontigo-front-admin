---
name: react-next-performance-review
description: Usa esta skill para revisar performance de componentes React, tablas y pantallas Next.js en este repo. Activala en code reviews, refactors, tablas lentas, waterfalls, rendering costoso, Query cache excesiva, Suspense, startTransition, useDeferredValue y optimizaciones compatibles con React 19 y Next.js 16.
argument-hint: '[archivo o modulo] [problema de performance]'
---

# React Next Performance Review

## Cuando usarla

- Revisiones de performance
- Pantallas con tablas lentas o filtros que se traban
- Rutas con demasiadas llamadas secuenciales
- Componentes grandes con demasiada logica en render

## Procedimiento

1. Buscar waterfalls de datos y mover operaciones independientes a `Promise.all()`.
2. Verificar si el problema nace en la frontera server/client antes de optimizar renders.
3. Revisar si hay componentes pesados que deban cargarse con `next/dynamic`.
4. Reducir props serializadas innecesarias desde Server Components hacia Client Components.
5. En interacciones no urgentes, considerar `startTransition`.
6. Si una lista costosa bloquea la entrada del usuario, considerar `useDeferredValue`.
7. Evitar memoizacion ritual. Solo aplicar cuando el costo o la identidad importen de verdad.
8. Revisar invalidaciones amplias de React Query y transformaciones pesadas dentro del render.
9. Preferir estructuras simples y estables antes que cascadas de `useMemo` y `useCallback`.

## Hallazgos tipicos a reportar

- awaits secuenciales innecesarios
- invalidaciones de cache demasiado amplias
- estado derivado guardado innecesariamente en `useState`
- efectos que hacen trabajo que deberia ocurrir en eventos o render derivado
- arrays ordenados con `sort()` mutando el origen en vez de `toSorted()`

## Referencias internas

- Aplicar junto con `AGENTS.md` cuando la tarea afecte arquitectura o estructura del repo
- Aplicar junto con `react-query-zustand-data-flow` si el cuello de botella nace en fetching, cache o estado global