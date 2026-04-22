# Engram MCP y Skills para LegalContigo

## Resumen ejecutivo

Para este repo conviene usar `engram-mcp-server` y no la variante `engram-mcp` basada en API key.

La razon es simple:

- `engram-mcp-server` es local-first, guarda memoria por proyecto en `.engram/memory.db`, funciona bien con VS Code + GitHub Copilot y no depende de una API cloud.
- `engram-mcp` usa `ENGRAM_API_KEY` contra un servicio externo y no es la mejor base para memoria interna por proyecto.

Para un panel administrativo interno con multiples modulos, roles y trabajo iterativo sobre el mismo codigo, la opcion local por proyecto es la mas razonable.

## Que aporta Engram

Engram agrega una capa de memoria persistente para agentes via MCP.

En la practica permite que el agente recuerde entre sesiones:

- decisiones de arquitectura
- convenciones del proyecto
- tareas abiertas
- cambios hechos en archivos
- notas resumidas por archivo
- handoffs entre sesiones o agentes

Eso reduce relectura de archivos, repeticion de contexto y perdida de decisiones ya tomadas.

## Variante recomendada

### Opcion recomendada: `engram-mcp-server`

Puntos clave para este repo:

- funciona con GitHub Copilot en VS Code
- soporta modo `universal`, que reduce la superficie MCP y el costo de contexto
- crea una base SQLite local por proyecto en `.engram/memory.db`
- permite guardar sesiones, decisiones, tareas, convenciones y notas de archivos
- se puede configurar de forma compartida desde `.vscode/mcp.json`

### Opcion no recomendada para este caso: `engram-mcp`

Esta variante:

- pide `ENGRAM_API_KEY`
- depende de un servicio externo
- no es la mejor base para un repo compartido que quiere mantener memoria interna local

## Configuracion MCP recomendada en VS Code

VS Code usa `.vscode/mcp.json` a nivel workspace. En este repo se eligio una configuracion `stdio` con un wrapper Node para mejorar el arranque en Windows.

### Configuracion actual del repo

- `.vscode/mcp.json`: registra el servidor `engram`
- `.vscode/run-engram-mcp.cjs`: wrapper que ejecuta `pnpm exec engram-mcp-server`
- `.engram/.gitignore`: evita versionar la base de memoria y el cache local
- `package.json`: declara `engram-mcp-server` y la allowlist de builds para `better-sqlite3`

### Por que esta configuracion

- `--mode=universal`: minimiza la superficie MCP y el costo de tokens
- `--project-root`: asegura que la memoria quede anclada a este repo y no a una memoria global compartida
- `stdio`: es el patron estandar para MCP local en VS Code
- wrapper local con `pnpm exec`: usa la dependencia instalada del repo y evita warnings de `npm` sobre configuraciones especificas de pnpm

## Notas importantes para Windows

La documentacion publica de `engram-mcp-server` menciona que `npx` puede dar problemas en algunos entornos Windows.

Por eso el repo usa un wrapper que:

- resuelve `pnpm.cmd` en Windows
- fija `cwd` al repo
- invoca el binario local de `engram-mcp-server` via `pnpm exec`

Si aun asi hubiera fallas de arranque, la alternativa mas directa es instalar `engram-mcp-server` globalmente y ajustar el wrapper o `mcp.json` para invocar el binario ya instalado.

## Flujo recomendado de uso con Engram

Si Engram esta disponible en la sesion, el patron esperado es:

1. iniciar la sesion de memoria antes de explorar el repo en profundidad
2. consultar notas de archivos conocidos antes de releerlos completos
3. registrar cambios relevantes despues de editar
4. registrar decisiones tecnicas cuando se cierre una alternativa importante
5. guardar resumen y pendientes al final de la sesion

## Que son las Skills y cuando usarlas

En VS Code, una skill es una carpeta con `SKILL.md` y, si hace falta, referencias, scripts o assets adicionales.

Sirven para workflows especializados y reutilizables, no para reglas globales.

Regla practica:

- `AGENTS.md`: reglas generales, convenciones y comportamiento siempre activo
- `.github/skills/`: procedimientos especializados que deben cargarse solo cuando el trabajo lo requiere

## Skills incluidas en LegalContigo

- `nextjs-app-router-feature-workflow`: rutas, boundaries y features con App Router
- `form-rhf-zod-shadcn`: formularios y validacion
- `react-query-zustand-data-flow`: data fetching, query keys, invalidaciones y estado global
- `react-next-performance-review`: performance, tablas, waterfalls y fronteras server/client

## Estructura esperada de una Skill

Ubicacion recomendada para skills compartidas del proyecto:

```text
.github/skills/<nombre>/
```

Estructura minima:

```text
.github/skills/<nombre>/
└── SKILL.md
```

## Como carga Copilot una Skill

El modelo no carga toda la skill siempre.

Hay tres niveles:

1. descubrimiento por `name` y `description`
2. carga del cuerpo de `SKILL.md` si la skill aplica
3. carga de archivos extra solo si son referenciados desde `SKILL.md`

Por eso la `description` debe incluir palabras clave reales del trabajo que queremos disparar.

## Estrategia recomendada para este repo

### Dejar en `AGENTS.md`

- principios globales del repo
- convenciones de estructura
- stack tecnico
- restricciones globales
- resumen del uso de Engram y skills

### Dejar en Skills

- procedimientos operativos repetibles
- checklists de revision
- flujos especializados por feature
- recetas para formularios, hooks de datos y performance

En otras palabras, `AGENTS.md` define la constitucion del proyecto y las skills definen los oficios.

## Recomendacion de mantenimiento

1. Revisar primero si una necesidad recurrente merece una skill nueva antes de engordar `AGENTS.md`.
2. Versionar las skills dentro del repo y no depender de instalaciones locales por usuario.
3. No mezclar memoria global entre proyectos; siempre mantener `--project-root`.
4. Curar cualquier skill externa antes de adaptarla a `.github/skills/`.