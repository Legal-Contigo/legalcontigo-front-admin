---
applyTo: '**'
---

<!-- BEGIN:nextjs-agent-rules -->
# Next.js: ALWAYS read docs before coding

Before any Next.js work, find and read the relevant doc in `node_modules/next/dist/docs/`.
Your training data is outdated — the docs are the source of truth.
<!-- END:nextjs-agent-rules -->

---

# AGENTS.md — LegalContigo Web

## Contexto del Proyecto

LegalContigo es un panel administrativo web para un bufete legal digital. Construido con **Next.js 16 (App Router)**, **React 19**, **TypeScript** y **Tailwind CSS**.

- **Docs del proyecto:** Lee `docs/flujograma.md` para entender el modelo de negocio, flujo operativo, roles y endpoints del backend.
- **Backend API:** `https://backend.legalcontigo.com/api` (Laravel, Bearer Token auth).
- **Roles:** Administrador, Master (Socio Senior), Abogado Asociado.
- **Rutas:** `/admin/*` para admin/master, `/lawyer/*` para abogados, `/login` público.

---

## Quick Reference (Comandos Esenciales)

```bash
pnpm install                   # Instalar dependencias
pnpm dev                       # Servidor desarrollo (con Turbopack)
pnpm dev:webpack               # Servidor desarrollo con Webpack (escape hatch)
pnpm build                     # Build producción
pnpm lint                      # Linting ESLint
pnpm test:run                  # Ejecutar tests de Vitest
```

### Validación Obligatoria del Agente

- Cuando el agente haga cambios grandes, toque varios archivos o modifique flujos principales, debe ejecutar `pnpm exec eslint` sobre los archivos afectados y además `pnpm build` antes de cerrar la tarea.
- Si `pnpm build` no puede ejecutarse o falla por una causa ajena al cambio realizado, el agente debe dejarlo explícito y explicar el bloqueo.

### MCP y Skills

```bash
.vscode/mcp.json                # Configuración MCP compartida del repo
.github/skills/                 # Workflows especializados cargados bajo demanda
docs/engram-mcp-skills-guide.md # Guía local de Engram y Agent Skills
```

---

## Integración de Engram y Skills

### Engram MCP

Este repo puede usar Engram vía MCP para memoria persistente de agentes a nivel proyecto.

- **Configuración compartida:** `.vscode/mcp.json`
- **Wrapper local:** `.vscode/run-engram-mcp.cjs`
- **Modo recomendado:** `engram-mcp-server --mode=universal --project-root <repo>`
- **Objetivo:** recordar decisiones, cambios, tareas, convenciones y notas de archivos entre sesiones

#### Reglas de uso cuando Engram esté disponible

1. **Inicio de sesión primero:** iniciar la sesión de memoria antes de explorar el repo en profundidad.
2. **Antes de abrir archivos conocidos:** consultar las notas del archivo si existen.
3. **Después de editar:** registrar cambios relevantes.
4. **Cuando se tome una decisión técnica:** registrar la decisión con una razón breve.
5. **Antes de cerrar sesión:** guardar resumen y pendientes.

### Skills del proyecto

Además de estas instrucciones globales, este repo define skills compartidas en `.github/skills/`.

Usarlas para workflows especializados, por ejemplo:

- formularios con RHF + Zod + shadcn/ui
- cambios de rutas y features con App Router
- revisiones de performance React/Next
- decisiones sobre React Query, Zustand, query keys e invalidaciones

Regla: usar `AGENTS.md` para principios globales y skills para procedimientos concretos cargados bajo demanda.

---

## Reglas del Proyecto

### Estructura y Organización

1. **Usa App Router** — No Pages Router. Todas las rutas en `src/app/`.
2. **Feature-based architecture** — El código específico de cada módulo va en `src/features/{modulo}/`. El código reutilizable global va en `src/shared/`.
3. **Convención de carpetas:**
   ```
   src/
   ├── app/           → Solo rutas (page.tsx, layout.tsx, loading.tsx, error.tsx)
   ├── features/      → Lógica por módulo (admin, auth, lawyer)
   │   └── {feature}/
   │       ├── components/
   │       ├── hooks/
   │       ├── lib/
   │       └── types/
   └── shared/        → Código compartido entre features
       ├── components/ → Componentes reutilizables
       │   └── ui/    → Primitivos shadcn/ui (NO EDITAR directamente)
       ├── hooks/
       └── lib/       → Utils, types, auth, API clients
   ```
4. **Archivos de ruta especiales** que debes crear en cada segmento:
   - `page.tsx` — Componente de página
   - `layout.tsx` — Layout compartido
   - `loading.tsx` — Skeleton/loading state (usar Suspense)
   - `error.tsx` — Error boundary
   - `not-found.tsx` — 404 personalizado

### Server Components vs Client Components

5. **Server Components por defecto.** Toda página y layout es Server Component a menos que necesite interactividad.
6. **`"use client"` solo cuando sea necesario:**
   - Hooks de React (`useState`, `useEffect`, `useRef`, etc.)
   - Event handlers (`onClick`, `onChange`, etc.)
   - APIs del navegador (`window`, `localStorage`, etc.)
   - Bibliotecas que requieren contexto del cliente
7. **Empuja `"use client"` lo más abajo posible en el árbol.** No marques una página completa como client si solo un botón necesita interactividad. Extrae ese botón a un Client Component separado.
8. **NO hacer fetch en Client Components** si puedes hacerlo en Server Components y pasar datos como props.

### Data Fetching

9. **Fetch en Server Components** — Usa `async` functions directamente en componentes del servidor:
   ```tsx
   // page.tsx (Server Component)
   export default async function LawyersPage() {
     const lawyers = await getLawyers();
     return <LawyersTable data={lawyers} />;
   }
   ```
10. **Capa de servicios API** — Todo fetch al backend debe ir en `src/shared/lib/api/`:
    ```
    src/shared/lib/api/
    ├── client.ts      → Fetch wrapper con auth headers
    ├── lawyers.ts     → getLawyers(), createLawyer(), etc.
    ├── clients.ts     → getClients(), createClient(), etc.
    ├── guards.ts      → getGuards(), createGuard(), etc.
    ├── subjects.ts    → getSubjects()
    ├── auth.ts        → login(), logout(), verify()
    └── types.ts       → Tipos de respuesta API
    ```
11. **Tipado de respuestas API** — El backend usa paginación Laravel. Tipar siempre:
    ```ts
    interface PaginatedResponse<T> {
      current_page: number;
      data: T[];
      first_page_url: string | null;
      from: number | null;
      last_page: number;
      last_page_url: string | null;
      links: { url: string | null; label: string; active: boolean }[];
      next_page_url: string | null;
      path: string | null;
      per_page: number;
      prev_page_url: string | null;
      to: number | null;
      total: number;
    }
    ```
12. **Parallel Data Fetching** — Cuando necesites múltiples datos, usa `Promise.all`:
    ```tsx
    const [lawyers, subjects, guards] = await Promise.all([
      getLawyers(),
      getSubjects(),
      getGuards(),
    ]);
    ```
13. **No llamar Route Handlers desde Server Components.** Accede directamente a las funciones de datos.

### Autenticación

14. **NextAuth.js v5** con Credentials provider contra el backend real:
    - Login: `POST /api/login` → recibe token.
    - El token se almacena en el JWT de NextAuth.
    - Todas las peticiones al backend incluyen `Authorization: Bearer <token>`.
    - Verificación: `GET /api/verify`.
    - Logout: `POST /api/logout`.
15. **Proxy (middleware)** en `src/proxy.ts` protege rutas. Solo lee cookies para checks optimistas — NO bases de datos.
16. **Auth checks seguros:** Hazlos en el Data Access Layer (DAL), no solo en UI.

### UI y Componentes

17. **shadcn/ui** para primitivos. Si necesitas un nuevo componente, usa `npx shadcn@latest add <nombre>`. NO escribas componentes UI base propios.
18. **Tailwind CSS** para estilos. No CSS modules ni styled-components.
19. **No usar `className` para lógica de estado.** Usa `data-attributes` o variantes de CVA.
20. **`<Link>` para navegación** — Nunca `<a>` directamente. Nunca `window.location` para navegación interna.
21. **`<Image>` para imágenes** — Usar el componente de Next.js, no `<img>`.
22. **Componentes de tabla** — Usar `@tanstack/react-table` con el wrapper en `shared/components/data-table.tsx`.
23. **Formularios** — Usar `react-hook-form` con resolvers de `zod` para validación.

### Patrones de Estado

24. **Server state** — Preferir Server Components + revalidación sobre estado client-side para datos del servidor.
25. **URL como fuente de verdad** — Usar `searchParams` para filtros, paginación, y tabs cuando sea posible.
26. **Server Actions** para mutaciones — Usa `"use server"` para crear/actualizar/eliminar datos:
    ```ts
    "use server"
    import { revalidatePath } from "next/cache";

    export async function assignLawyer(caseId: string, lawyerId: string) {
      await apiClient.put(`/cases/${caseId}/assign`, { lawyer_id: lawyerId });
      revalidatePath("/admin/dashboard");
    }
    ```
27. **`revalidatePath` / `revalidateTag`** después de cada mutación para mantener datos frescos.

### TypeScript

28. **Strict mode ON.** No usar `any` — prefer `unknown` y type guards.
29. **Tipos del dominio** en `src/shared/lib/types.ts`:
    - `UserRole`: `"master" | "admin" | "abogado"`
    - `CaseStatus`: `"por_asignar" | "asignado" | "recibido" | "en_llamada" | "finalizado"`
    - `Priority`: `"baja" | "media" | "alta"`
    - `CaseSubject`: `"civil" | "laboral" | "mercantil" | "penal" | "familiar" | "otro"`
30. **Interfaces para props** — Siempre definir las props de un componente como interface.
31. **Usar `satisfies`** para asegurar literales sin perder inferencia.

### Performance (Checklist de Producción Vercel)

32. **Layouts para compartir UI** — Usan partial rendering en navegación. No duplicar sidebars/headers.
33. **Lazy loading** — Usa `dynamic()` de Next.js para componentes pesados (charts, tablas complejas):
    ```tsx
    const CasesTable = dynamic(
      () => import("@/features/admin/components/cases-table").then(m => m.CasesTable),
      { ssr: false }
    );
    ```
34. **Code splitting automático** — Next.js divide por ruta. No crees bundles manuales.
35. **Streaming y Suspense** — Envuelve componentes que hacen fetch en `<Suspense>`:
    ```tsx
    <Suspense fallback={<TableSkeleton />}>
      <CasesTable />
    </Suspense>
    ```
36. **Prefetching** — `<Link>` prefetchea automáticamente. Aprovéchalo para navegación fluida.

### Seguridad

37. **Variables de entorno:** Las públicas usan `NEXT_PUBLIC_` prefix. Las privadas (tokens, secrets) NUNCA llevan ese prefix.
38. **Archivos `.env*`** en `.gitignore`. NUNCA commitear secrets.
39. **Validar en servidor** — No confiar solo en validación client-side. Server Actions y Route Handlers siempre validan.
40. **HttpOnly cookies** para sesiones. No `localStorage` para tokens de autenticación.
41. **CSRF protection** — NextAuth.js lo maneja. No deshabilitarlo.

### Error Handling

42. **`error.tsx`** en cada segmento para error boundaries con UI de recuperación.
43. **`global-error.tsx`** en `app/` como fallback global.
44. **`not-found.tsx`** para 404 personalizados.
45. **Try/catch en Server Actions** — Retorna mensajes de error user-friendly:
    ```ts
    try {
      await apiClient.post("/lawyers", data);
      revalidatePath("/admin/lawyers");
    } catch (error) {
      return { error: "No se pudo crear el abogado. Intente nuevamente." };
    }
    ```

### Testing

46. **Vitest** para unit tests y utils.
47. **Playwright** para E2E.
48. **Testing Library** para componentes.
49. **Mock del API client** en tests, no del backend real.

### Convenciones de Código

50. **Nombres en español** para elementos de dominio (variables, types): `CaseStatus`, `Priority`, `CaseSubject`, `assignLawyer`.
51. **Nombres en inglés** para patterns técnicos: `useMobile`, `DataTable`, `fetchClient`.
52. **kebab-case** para archivos de componentes: `cases-table.tsx`, `stats-cards.tsx`.
53. **PascalCase** para componentes: `CasesTable`, `StatsCards`.
54. **camelCase** para funciones y variables: `handleAssignLawyer`, `filteredCases`.
55. **Barrel exports** (`index.ts`) en cada carpeta de componentes de feature.

### Mantenibilidad (DRY, KISS, SOLID)

56. **Máximo 300 líneas por archivo.** Si un archivo supera las 300 líneas, debe refactorizarse extrayendo sub-componentes, hooks, utilidades o tipos a archivos separados. Archivos de más de 400 líneas son **inaceptables** y deben dividirse antes de hacer merge.
57. **Excepciones permitidas (máximo ~400 líneas):**
    - Archivos generados por `shadcn/ui` en `shared/components/ui/` (no editar directamente).
    - Archivos de tipos/interfaces puros (`types.ts`) si contienen solo definiciones de tipo.
    - Archivos de datos mock (`mock-data.ts`) usados solo en desarrollo.
58. **DRY (Don't Repeat Yourself):**
    - Extraer lógica duplicada a hooks (`useX`) o funciones utilitarias.
    - Componentes similares deben compartir un componente base con props de configuración.
    - Schemas de Zod reutilizables deben ir en archivos `schema.ts` separados.
59. **KISS (Keep It Simple, Stupid):**
    - Un componente = una responsabilidad. Si el nombre necesita "and" o "or", divídelo.
    - Evitar abstracciones prematuras — extraer solo cuando haya duplicación real (regla de 3).
    - Preferir composición sobre herencia/props complejas.
60. **SOLID aplicado a React:**
    - **S (Single Responsibility):** Cada archivo tiene una sola razón para cambiar. Separar lógica de presentación (hooks vs componentes).
    - **O (Open/Closed):** Componentes extensibles vía props/children, no modificando el componente base.
    - **D (Dependency Inversion):** Inyectar dependencias (API clients, configs) como props o contexto, no importar directamente en componentes hoja.
61. **Estrategia de descomposición cuando un archivo crece:**
    - **Componente grande →** Extraer sub-componentes a archivos hermanos: `calendar-header.tsx`, `calendar-day-view.tsx`, `calendar-week-view.tsx`.
    - **Diálogo/formulario grande →** Separar schema (`schema.ts`), hook de formulario (`use-form.ts`), y UI del diálogo.
    - **Muchas funciones helper →** Mover a `lib/` o `utils/` del feature correspondiente.
    - **Componente con mucho estado →** Extraer lógica a un custom hook.

### Git

62. **Commits en español** con prefijos:
    - `feat:` nueva funcionalidad
    - `fix:` corrección de bug
    - `refactor:` reestructuración sin cambio funcional
    - `style:` cambios de estilos/formato
    - `docs:` documentación
    - `chore:` tareas de mantenimiento
63. **Branch naming:** `feature/admin-lawyers-crud`, `fix/auth-redirect`, `refactor/api-layer`.

---

## Referencia Rápida de Colores (Tema LegalContigo)

| Token | Uso | Ejemplo |
|-------|-----|---------|
| `text-petroleo` | Títulos principales | Headers del dashboard |
| `bg-muted` | Fondos secundarios | Cards, badges neutros |
| `#22c55e` | Prioridad Baja | Badge verde |
| `#eab308` | Prioridad Media | Badge amarillo |
| `#ef4444` | Prioridad Alta | Badge rojo |

---

## Cheatsheet de Decisiones

| ¿Qué necesito? | Usa esto |
|----------------|----------|
| Fetch de datos al backend | Server Component + función en `shared/lib/api/` |
| Interactividad (clicks, inputs) | Client Component con `"use client"` |
| Formulario con validación | `react-hook-form` + `zod` + Server Action |
| Tabla de datos | `@tanstack/react-table` + `DataTable` wrapper |
| Mutación (crear/editar/borrar) | Server Action + `revalidatePath` |
| Estado de filtros/paginación | `searchParams` (URL) |
| Loading state | `loading.tsx` o `<Suspense>` |
| Error handling | `error.tsx` + try/catch en Server Actions |
| Componente UI nuevo | `npx shadcn@latest add <nombre>` |
| Navegación | `<Link>` de `next/link` |
| Imagen | `<Image>` de `next/image` |
| Toast/notificación | `sonner` |
| Chart/gráfica | `recharts` |
| Redirección desde server | `redirect()` de `next/navigation` |
