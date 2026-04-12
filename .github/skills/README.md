# Skills del proyecto

Estas skills viven en el repo para que el equipo comparta el mismo contexto operativo en VS Code, Copilot CLI y agentes compatibles con Agent Skills.

## Criterio de uso

- `AGENTS.md`: reglas globales, arquitectura y convenciones base del proyecto
- `.github/skills/`: workflows especializados que deben cargarse solo cuando aplican

## Skills incluidas

- `nextjs-app-router-feature-workflow`: alta y mantenimiento de rutas, features y boundaries en Next.js 16 con App Router
- `form-rhf-zod-shadcn`: formularios con React Hook Form, Zod y shadcn/ui
- `react-query-zustand-data-flow`: reglas para hooks de datos, query keys, invalidaciones y estado global
- `react-next-performance-review`: revisión y refactor de performance React/Next para tablas, filtros y waterfalls

## Origen y criterio de curacion

Estas skills internas estan alineadas con:

- la arquitectura documentada en `AGENTS.md`
- el dominio y flujo operativo en `docs/flujograma.md`
- la guia local `docs/engram-mcp-skills-guide.md`
- patrones externos revisados desde `skills.sh`, especialmente `vercel-react-best-practices` y `vercel-composition-patterns`

## Como agregar mas skills

1. Descubrir candidates en `https://skills.sh/`
2. Revisar seguridad, contenido y compatibilidad con Next.js 16, App Router y TypeScript
3. Adaptar la skill al repo en vez de depender de una instalacion local por usuario
4. Mantener `name` igual al nombre de la carpeta
5. Incluir en la `description` palabras clave reales para que Copilot la cargue cuando corresponda