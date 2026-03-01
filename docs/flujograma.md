# LegalContigo — Arquitectura Web (Panel Administrativo)

## Visión General

LegalContigo es un ecosistema legal digital bajo modelo de suscripción mensual. Este repositorio corresponde al **panel administrativo web** construido con **Next.js 16 (App Router)**, utilizado por **Administradores**, **Masters (Socios Senior)** y **Abogados Asociados**.

> La app móvil del cliente (React Native + Expo) es un proyecto aparte.

---

## 1. Roles y Acceso

| Rol | Acceso | Ruta base |
|-----|--------|-----------|
| **Administrador** | Panel de control total: triaje, asignación, guardias, clientes | `/admin/dashboard` |
| **Master (Socio Senior)** | Supervisión, auditoría, intervención experta, corrección de triaje | `/admin/dashboard` |
| **Abogado Asociado** | Bandeja personal, gestión de casos asignados, reportes | `/lawyer/dashboard` |

### Lógica de Redirección (Proxy/Middleware)
- Al loguearse, el middleware redirige según rol:
  - `rol === 'master' || rol === 'admin'` → `/admin/dashboard`
  - `rol === 'abogado'` → `/lawyer/dashboard`
- Rutas protegidas por JWT (Bearer Token) contra el backend.

---

## 2. Backend API

**Base URL:** `https://backend.legalcontigo.com/api`  
**Auth:** Bearer Token (`Authorization: Bearer <token>`)  
**Docs:** https://backend.legalcontigo.com/docs/api

### Endpoints Disponibles (verificado contra OpenAPI spec 2025-03-01)

#### Auth
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/login` | Iniciar sesión (email + password) → retorna `{data: {token, token_type, expires_at, user}}` |
| `GET` | `/verify` | Verificar token activo |
| `POST` | `/logout` | Cerrar sesión (invalida token) |

> **Nota sobre Roles:** El login NO retorna `role`. Los roles se obtienen de `GET /users/{id}` que devuelve `roles: RoleNameResource[]` donde `RoleNameResource = {id, name, color}` (Spatie). Actualmente retorna `roles: []` (vacío) para todos los usuarios. Mientras tanto, el frontend usa `"sin_rol"` como default y permite acceso a ambos dashboards.

#### Clients (Clientes) — CRUD Completo ✅
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/clients` | Listar clientes (paginado, filtro `?search=`) |
| `POST` | `/clients` | Crear cliente (name, last_name, type[V,E,J,G,P], identification, code, phone, year_of_birth, gender[M,F,O], email, password) |
| `GET` | `/clients/{id}` | Detalle del cliente |
| `PUT` | `/clients/{id}` | Actualizar cliente |
| `DELETE` | `/clients/{id}` | Eliminar cliente |

#### Lawyers (Abogados) — CRUD Completo ✅
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/lawyers` | Listar abogados (paginado) — Incluye: id, name, second_name, last_name, type, identification, year_of_birth, gender, email, address, is_active, code_inpre |
| `POST` | `/lawyers` | Crear abogado (datos personales + availabilities[int[]] + subjects[int[]]) |
| `GET` | `/lawyers/{id}` | Detalle del abogado |
| `PUT` | `/lawyers/{id}` | Actualizar abogado |
| `DELETE` | `/lawyers/{id}` | Eliminar abogado |

#### Guards (Guardias) — CRUD Completo ✅
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/guards` | Listar guardias (paginado, filtro `?all=true`) |
| `POST` | `/guards` | Crear guardia (lawyer_id, since: datetime, until: datetime) |
| `GET` | `/guards/{id}` | Detalle de la guardia |
| `PUT` | `/guards/{id}` | Actualizar guardia |
| `DELETE` | `/guards/{id}` | Eliminar guardia |

#### Availabilities (Disponibilidades) — Sin PUT
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/availabilities` | Listar horarios de disponibilidad |
| `POST` | `/availabilities` | Crear disponibilidad (name, since: "08:00", until: "17:00", description?) |
| `DELETE` | `/availabilities/{id}` | Eliminar disponibilidad |

#### Subjects (Materias Legales) — CRUD Completo ✅
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/subjects` | Listar materias (`?remove_pagination=true` para sin paginar) |
| `POST` | `/subjects` | Crear materia |
| `GET` | `/subjects/{id}` | Detalle de la materia |
| `PUT` | `/subjects/{id}` | Actualizar materia |
| `DELETE` | `/subjects/{id}` | Eliminar materia |

#### Plans (Planes de Suscripción)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/plans` | Listar planes (id, name, price, duration) |
| `POST` | `/plans` | Crear plan |
| `GET` | `/plans/{id}` | Detalle del plan |
| `DELETE` | `/plans/{id}` | Eliminar plan (no hay PUT) |

#### Subscriptions (Suscripciones) — Solo lectura
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/subscriptions` | Listar suscripciones |
| `GET` | `/subscriptions/{id}` | Detalle de suscripción |

#### SubscriptionHistory (Historial) — Solo lectura
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/subscriptionHistory` | Listar historial de suscripciones |
| `GET` | `/subscriptionHistory/{id}` | Detalle del historial |

#### Users (Usuarios) — CRUD Completo ✅
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/users` | Listar usuarios |
| `POST` | `/users` | Crear usuario |
| `GET` | `/users/{id}` | Detalle del usuario (incluye `roles: RoleNameResource[]`) |
| `PUT` | `/users/{id}` | Actualizar usuario |
| `DELETE` | `/users/{id}` | Eliminar usuario |

#### CodePhone (Códigos telefónicos)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/code_phone` | Listar prefijos telefónicos |

### Patrón de Respuesta Paginada
Todos los listados usan paginación estándar de Laravel:
```json
{
  "current_page": 1,
  "data": [...],
  "first_page_url": "...",
  "from": 1,
  "last_page": 1,
  "last_page_url": "...",
  "links": [{ "url": "...", "label": "...", "active": true }],
  "next_page_url": null,
  "path": "...",
  "per_page": 15,
  "prev_page_url": null,
  "to": 10,
  "total": 10
}
```

---

## 3. Módulos de la Plataforma Web

### A. Módulo de Autenticación (Común)

**Pantalla: Login** (`/login`)
- Input: Correo y Contraseña.
- Integración: `POST /api/login` → recibe token → almacenar en sesión (NextAuth.js).
- Verificación: `GET /api/verify` para validar sesión activa.
- Logout: `POST /api/logout` para invalidar token.
- Redirección por rol al login exitoso.

### B. Módulo del ADMINISTRADOR / MASTER

#### 1. Dashboard General — Bandeja de Entrada (`/admin/dashboard`)
- **Componente:** Tabla de Casos (Data Grid con `@tanstack/react-table`).
- **Columnas:** ID Caso, Cliente, Fecha Creación, Estado (Badge), Prioridad (Editable), Materia (Editable), Abogado Asignado (Dropdown/Select).
- **Filtros (Tabs):**
  - "Sin Asignar" (por defecto) — casos `status === 'por_asignar'`
  - "Activos" — casos en proceso
  - "Urgentes" — `priority === 'alta'` y no finalizados
  - "Necesitan Ayuda" — casos con flag `needsHelp`
- **Acciones Visuales:**
  - Selector de Prioridad: Baja (Verde), Media (Amarillo), Alta (Rojo).
  - Selector de Materia: Civil, Laboral, Mercantil, Penal, Familiar, Otro (datos de `/api/subjects`).
  - Selector de Abogado: Dropdown con abogados de guardia (datos de `/api/lawyers` + `/api/guards`).
- **Charts:** Métricas de casos por estado, prioridad y tendencia.

#### 2. Todos los Casos (`/admin/cases`)
- Vista completa de todos los casos con filtros por estado (Todos, Pendientes, Activos, Completados).
- Stats cards con contadores.

#### 3. Gestión de Abogados (`/admin/lawyers`)
- Listado paginado de abogados (datos de `/api/lawyers`).
- Crear nuevo abogado (`POST /api/lawyers`).
- Ver estado de guardia actual.
- Asignación de disponibilidades y materias.

#### 4. Detalle del Caso — Vista Master (`/admin/case/[id]`)
- Visualización completa de info del cliente.
- Historial: Log de actividades (quién hizo qué y cuándo).
- Alerta de emergencia si un abogado pidió "Ayuda" (`needsHelp: true`).
- Capacidad de reasignar materia y abogado.

### C. Módulo del ABOGADO

#### 1. Mi Bandeja Personal (`/lawyer/dashboard`)
- Lógica: Solo mostrar casos asignados al abogado logueado.
- Estado Visual "Nuevo": Casos recién asignados resaltados hasta que se acepten.
- **Acción Principal:** Botón "MARCAR COMO RECIBIDO" — genera timestamp de `receivedAt`.
- UX: Botón grande, bloquear otras acciones hasta que se presione.

#### 2. Gestión del Caso — Workspace (`/lawyer/case/[id]`)
- **Header:** Datos del cliente y estatus actual.
- **Sección A — Agenda:**
  - Botón/Link a WhatsApp (generador de link dinámico con teléfono del cliente).
  - Datepicker/Calendario para "Agendar Llamada" (`scheduledCallAt`).
- **Sección B — Ejecución:**
  - Toggle/Check: "¿Se realizó la llamada?" (`callCompleted`).
  - Si NO: Input obligatorio "Motivo" (`callMissedReason`) → Botón "Re-agendar".
  - Si SÍ: Habilita la sección de reporte.
- **Sección C — Cierre (El Candado):**
  - Formulario de Reporte: Textarea amplio para documentar la asesoría (`report`).
  - Botón "Finalizar Caso":
    - **Disabled** (Gris): Si el campo de reporte está vacío.
    - **Enabled** (Color Principal): Solo cuando hay texto en el reporte.
- **Botón Flotante:** "Necesito Ayuda" (escalar al Master, activa flag `needsHelp`).

---

## 4. Flujo Operativo Completo

```
┌─────────────────┐
│  FASE 1: ACCESO │
└────────┬────────┘
         │
   Cliente solicita asesoría (App Móvil)
   → Sistema verifica suscripción activa
   → Caso entra en Bandeja General (status: por_asignar)
         │
┌────────▼──────────────┐
│ FASE 2: TRIAJE (Admin)│
└────────┬──────────────┘
         │
   Admin lee caso →
   Asigna Materia (Civil, Laboral, etc.) [subjects] →
   Asigna Prioridad (Baja/Media/Alta) →
   Selecciona Abogado de Guardia [guards] →
   Notificación push al abogado
   → status: asignado
         │
┌────────▼───────────────────┐
│ FASE 3: RECEPCIÓN (Abogado)│
└────────┬───────────────────┘
         │
   Abogado ve caso en su bandeja →
   Presiona "MARCAR COMO RECIBIDO" →
   → Genera timestamp (receivedAt)
   → status: recibido
   → Cliente ve en timeline: "Abogado Asignado"
         │
┌────────▼──────────────────────┐
│ FASE 4: ASESORÍA (Llamada)    │
└────────┬──────────────────────┘
         │
   Abogado agenda llamada (scheduledCallAt) →
   Contacta al cliente por teléfono →
   ¿Llamada exitosa?
     ├─ NO → Reportar motivo + Re-agendar
     │       (callMissedReason, status se mantiene)
     ├─ AYUDA → Botón "Necesito Ayuda" (needsHelp: true)
     │          Master interviene
     └─ SÍ → callCompleted: true
              → status: en_llamada
         │
┌────────▼──────────────────────────┐
│ FASE 5: CIERRE (Reporte Obligat.) │
└────────┬──────────────────────────┘
         │
   Abogado redacta reporte (report) →
   Sistema NO permite finalizar sin reporte →
   Botón "Finalizar" se activa →
   → status: finalizado
   → closedAt: timestamp
         │
┌────────▼────────────────────────┐
│ FASE 6: ENTREGA (Transparencia) │
└─────────────────────────────────┘
         │
   Cliente recibe notificación →
   Visualiza timeline completo →
   Descarga reporte legal →
   Ciclo cerrado ✓
```

---

## 5. Estados y Badges (UI Kit Compartido)

### Prioridad
| Nivel | Color | Hex |
|-------|-------|-----|
| 🟢 Baja | Green-500 | `#22c55e` |
| 🟡 Media | Yellow-500 | `#eab308` |
| 🔴 Alta | Red-500 | `#ef4444` |

### Estados del Caso
| Estado | Badge | Descripción |
|--------|-------|-------------|
| `por_asignar` | 🆕 Gris/Neutro | Caso nuevo, esperando triaje |
| `asignado` | 🔵 Azul | Asignado a abogado, esperando aceptación |
| `recibido` | 🔵 Azul Oscuro | Abogado aceptó (timestamp generado) |
| `en_llamada` | 🟣 Púrpura/Indigo | Coordinando/ejecutando asesoría |
| `finalizado` | ✅ Verde Oscuro | Caso cerrado con reporte |

---

## 6. Estructura de Carpetas (Actual)

```
src/
├── app/                          # App Router (rutas)
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Redirect al dashboard
│   ├── globals.css               # Estilos globales (Tailwind)
│   ├── admin/                    # Rutas del Admin/Master
│   │   ├── layout.tsx            # Layout con sidebar admin
│   │   ├── dashboard/page.tsx    # Bandeja principal
│   │   ├── cases/page.tsx        # Todos los casos
│   │   ├── case/[id]/page.tsx    # Detalle del caso
│   │   └── lawyers/page.tsx      # Gestión de abogados
│   ├── lawyer/                   # Rutas del Abogado
│   │   ├── layout.tsx            # Layout con sidebar abogado
│   │   ├── dashboard/page.tsx    # Bandeja personal
│   │   ├── cases/page.tsx        # Mis casos
│   │   └── case/[id]/page.tsx    # Workspace del caso
│   ├── login/page.tsx            # Pantalla de login
│   └── api/auth/[...nextauth]/   # API route NextAuth.js
├── proxy.ts                      # Middleware de autenticación y rutas
├── features/                     # Lógica por módulo (Feature-based)
│   ├── admin/components/         # Componentes del admin
│   ├── auth/components/          # Componentes de auth
│   └── shared/components/        # Componentes compartidos entre features
└── shared/                       # Código compartido global
    ├── components/               # Componentes reutilizables
    │   ├── ui/                   # Primitivos shadcn/ui
    │   └── *.tsx                 # Sidebar, header, charts, etc.
    ├── hooks/                    # Custom hooks
    └── lib/                      # Utilidades, tipos, auth config
        ├── auth.ts               # Configuración NextAuth.js
        ├── types.ts              # Tipos TypeScript del dominio
        ├── mock-data.ts          # Datos mock (dev, reemplazar por API)
        └── utils.ts              # Utilidades generales
```

---

## 7. Stack Tecnológico

| Categoría | Tecnología |
|-----------|-----------|
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS, shadcn/ui |
| Tablas | @tanstack/react-table |
| Formularios | react-hook-form + zod |
| Auth | NextAuth.js v5 (beta) |
| Charts | Recharts |
| Iconos | @tabler/icons-react, lucide-react |
| DnD | @dnd-kit |
| Fechas | date-fns, react-day-picker |
| Notificaciones | Sonner |

---

## 8. Mapa de Módulos — Estado Backend vs Frontend

> Última revisión: 2025-03-01 (verificado contra OpenAPI spec)

### Leyenda
- ✅ **Listo** — Backend y frontend alineados, se puede construir completo
- ⚠️ **Parcial** — Backend tiene algunos endpoints, se puede empezar con lo disponible
- ❌ **Sin backend** — No hay endpoints, requiere desarrollo backend primero o mock completo
- 🔨 **Frontend existe** — Ya hay UI construida (con mocks)

---

### Inventario de Endpoints del Backend (verificado contra OpenAPI spec 2025-03-01)

| Grupo | GET (listar) | GET (detalle) | POST (crear) | PUT (editar) | DELETE | Notas |
|-------|:---:|:---:|:---:|:---:|:---:|-------|
| **Auth** | `GET /verify` | — | `POST /login`, `POST /logout` | — | — | Completo. Login NO retorna role. |
| **Clients** | ✅ | ✅ `/{id}` | ✅ | ✅ `/{id}` | ✅ `/{id}` | CRUD completo |
| **Lawyers** | ✅ | ✅ `/{id}` | ✅ | ✅ `/{id}` | ✅ `/{id}` | CRUD completo |
| **Guards** | ✅ (?all=true) | ✅ `/{id}` | ✅ | ✅ `/{id}` | ✅ `/{id}` | CRUD completo |
| **Availabilities** | ✅ | — | ✅ | — | ✅ `/{id}` | Sin PUT (editar) |
| **Subjects** | ✅ (?remove_pagination) | ✅ `/{id}` | ✅ | ✅ `/{id}` | ✅ `/{id}` | CRUD completo |
| **Plans** | ✅ | ✅ `/{id}` | ✅ | — | ✅ `/{id}` | Sin PUT |
| **Subscriptions** | ✅ | ✅ `/{id}` | — | — | — | Solo lectura |
| **SubscriptionHistory** | ✅ | ✅ `/{id}` | — | — | — | Solo lectura |
| **Users** | ✅ | ✅ `/{id}` (con roles[]) | ✅ | ✅ `/{id}` | ✅ `/{id}` | CRUD completo. Incluye roles Spatie |
| **CodePhone** | ✅ | — | — | — | — | Utilidad (prefijos VE) |
| **Cases/Consultas** | — | — | — | — | — | ❌ **NO EXISTE** — Es el core del flujo |

---

### MÓDULOS POR CONSTRUIR (Panel Administrativo)

#### PRIORIDAD 1 — Fundación (✅ COMPLETADO)

| # | Módulo | Ruta | Estado Backend | Estado Frontend | Descripción |
|---|--------|------|:-:|:-:|-------------|
| 1 | **Auth Real** | `/login` | ✅ Completo | ✅ Integrado | NextAuth.js v5 conectado a `POST /login`. Token en JWT. Obtención de roles via `GET /users/{id}`. Mientras roles estén vacíos, usa `"sin_rol"` → acceso a ambos dashboards. |
| 2 | **Capa de API** | (infraestructura) | ✅ | ✅ Completa | `src/shared/lib/api/` con fetch wrapper autenticado, funciones tipadas por recurso, interceptores, TanStack Query hooks, Zustand auth store. |
| 3 | **Gestión de Abogados** | `/admin/lawyers` | ✅ CRUD completo | ✅ Página + CRUD | Listar, crear, editar (PUT), eliminar (DELETE) abogados. Backend tiene todos los endpoints. |
| 4 | **Gestión de Clientes** | `/admin/clients` | ✅ CRUD completo | ✅ Página + CRUD | Tabla paginada con búsqueda, crear, editar, eliminar cliente. |

#### PRIORIDAD 2 — Operaciones (✅ COMPLETADO / ⚠️ En Progeso)

| # | Módulo | Ruta | Estado Backend | Estado Frontend | Descripción |
|---|--------|------|:-:|:-:|-------------|
| 5 | **Gestión de Guardias** | `/admin/guards` | ✅ CRUD completo | ✅ Página + CRUD | Crear, editar, eliminar guardias. Backend tiene PUT y DELETE. |
| 6 | **Disponibilidades** | `/admin/availabilities` | ⚠️ Sin PUT | ✅ Página + CRUD | Crear y eliminar disponibilidades. No hay endpoint de actualización en backend — el frontend usa DELETE + POST como workaround. |
| 7 | **Materias (Subjects)** | (select dentro de otros módulos) | ✅ CRUD completo | ⚠️ Solo consumo | Backend tiene CRUD completo (POST, PUT, DELETE). Frontend lo usa solo como dropdown. Podría crearse un ABM si se necesita. |
| 8 | **Planes y Suscripciones** | `/admin/subscriptions` | ⚠️ Lectura + parcial | ❌ No existe | Plans tiene POST y DELETE pero no PUT. Subscriptions es solo lectura. Podría construirse vista de planes con creación/eliminación. |
| 9 | **Gestión de Usuarios** | `/admin/users` | ✅ CRUD completo | ❌ No existe | **NUEVO:** Backend tiene CRUD de usuarios con roles Spatie. Útil para asignar roles cuando el backend los active. |

#### PRIORIDAD 3 — Core del Negocio (⚠️ REQUIERE BACKEND NUEVO)

| # | Módulo | Ruta | Estado Backend | Estado Frontend | Descripción |
|---|--------|------|:-:|:-:|-------------|
| 10 | **Dashboard — Bandeja de Casos** | `/admin/dashboard` | ❌ Sin endpoints | 🔨 UI existe (mock) | **ES EL MÓDULO PRINCIPAL.** Necesita endpoints de backend que aún NO existen: listar casos, filtrar por estado, asignar abogado, cambiar prioridad/materia. Mientras tanto: mantener mock-data como referencia de la UI deseada. |
| 11 | **Detalle del Caso (Admin)** | `/admin/case/[id]` | ❌ Sin endpoints | 🔨 Página existe (mock) | Ver caso completo, historial de actividades, reasignar abogado/materia, flag needsHelp. Requiere backend de cases. |
| 12 | **Todos los Casos** | `/admin/cases` | ❌ Sin endpoints | 🔨 Página existe (mock) | Vista filtrada de todos los casos con tabs. Requiere backend de cases. |

#### PRIORIDAD 4 — Portal del Abogado (⚠️ REQUIERE BACKEND NUEVO)

| # | Módulo | Ruta | Estado Backend | Estado Frontend | Descripción |
|---|--------|------|:-:|:-:|-------------|
| 13 | **Bandeja del Abogado** | `/lawyer/dashboard` | ❌ Sin endpoints | 🔨 Página existe (mock) | Casos del abogado logueado. "Marcar como recibido". Requiere endpoint de cases filtrado por abogado. |
| 14 | **Workspace del Caso** | `/lawyer/case/[id]` | ❌ Sin endpoints | 🔨 Página existe (mock) | Agendar llamada, marcar como completada, redactar reporte, botón "Necesito Ayuda". Requiere varios endpoints de mutación de cases. |

---

### Endpoints que el Backend NECESITA crear (para Prioridad 3 y 4)

```
# Cases / Consultas (CORE) — ÚNICO módulo sin endpoints
GET    /api/cases                  → Listar casos (paginado, filtros: status, priority, lawyer_id, subject_id)
GET    /api/cases/{id}             → Detalle del caso (con cliente, abogado, actividades)
POST   /api/cases                  → Crear caso (desde app móvil, pero admin podría necesitarlo)
PUT    /api/cases/{id}             → Actualizar caso (prioridad, materia, status)
PUT    /api/cases/{id}/assign      → Asignar abogado a un caso
PUT    /api/cases/{id}/receive     → Abogado marca como recibido
PUT    /api/cases/{id}/schedule    → Agendar llamada (scheduledCallAt)
PUT    /api/cases/{id}/complete    → Marcar llamada completada + reporte
PUT    /api/cases/{id}/help        → Escalar al master (needsHelp flag)
PUT    /api/cases/{id}/close       → Finalizar caso (requiere reporte)

# Actividades / Timeline
GET    /api/cases/{id}/activities  → Historial de eventos del caso

# Roles (mejorar)
# Ya existe GET /users/{id} con roles[] pero actualmente retorna vacío.
# Necesita: asignación de roles a usuarios para activar el sistema de permisos.

# Availabilities (mejorar)
PUT    /api/availabilities/{id}    → Actualizar disponibilidad (actualmente no existe)
```

---

### Orden de Implementación (Actualizado 2025-03-01)

```
✅ COMPLETADO: Módulos 1-6 (Auth, API, Abogados, Clientes, Guardias, Disponibilidades)
   └─ Capa API completa, TanStack Query hooks, Zustand store
   └─ 4 páginas CRUD funcionando con datos reales del backend

⬜ PENDIENTE: Módulos 7-9 (Materias ABM, Planes/Suscripciones, Usuarios)
   └─ Backend tiene endpoints — solo falta construir las páginas
   └─ Subjects podría ser un ABM simple (CRUD completo en backend)
   └─ Users ABM es importante para cuando se activen los roles

⬜ BLOQUEADO: Módulos 10-14 (Casos — requiere backend)
   └─ UI ya existe con mocks, conectar cuando backend cree /api/cases
```

---

### Notas Importantes

1. **No existe endpoint de "Cases/Consultas"** — Es el único vacío crítico restante. Todo el flujo operativo (triaje → asignación → asesoría → cierre) depende de estos endpoints. Comunicar al equipo backend como prioridad.

2. **Backend mucho más completo de lo esperado** — Lawyers, Guards, Subjects, Users y Clients tienen CRUD completo. Muchos endpoints que se asumían faltantes ya existen. Las funciones mock en el frontend pueden reemplazarse por llamadas reales.

3. **Sistema de roles preparado pero inactivo** — `GET /users/{id}` retorna `roles: RoleNameResource[]` con schema Spatie `{id, name, color}`. Actualmente vacío. Cuando el backend asigne roles, el frontend los detecta automáticamente y activa la protección de rutas (proxy.ts + layouts).

4. **Patrón "sin_rol" temporal** — Mientras roles estén vacíos, el usuario recibe `role: "sin_rol"`. El proxy permite acceso a todas las rutas. Los guards de rol en los layouts están comentados. Para reactivar: (a) backend asigna roles, (b) descomentar guards en `admin/layout.tsx` y `lawyer/layout.tsx`.

5. **El frontend ya tiene UI con mocks para**: Dashboard, Cases, Case Detail (admin y lawyer). Cuando el backend cree los endpoints de cases, solo hay que reemplazar `mock-data.ts` por llamadas reales.

6. **Testing:** Vitest instalado y configurado. Cada módulo nuevo debe incluir tests desde el inicio:
   - Tests unitarios para funciones de API (`src/shared/lib/api/*.test.ts`)
   - Tests de componentes con Testing Library
   - Scripts: `pnpm test` (watch), `pnpm test:run` (CI), `pnpm test:coverage`

