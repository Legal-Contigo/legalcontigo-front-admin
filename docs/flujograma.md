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

### Endpoints Disponibles

#### Auth
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/login` | Iniciar sesión (email + password) → retorna token |
| `GET` | `/verify` | Verificar token activo |
| `POST` | `/logout` | Cerrar sesión (invalida token) |

#### Clients (Clientes)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/clients` | Listar clientes (paginado, filtro `?search=`) |
| `POST` | `/clients` | Crear cliente (name, last_name, type[V,E,J,G,P], identification, code, phone, year_of_birth, gender[M,F,O], email, password) |
| `PUT` | `/clients/{id}` | Actualizar cliente |

#### Lawyers (Abogados)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/lawyers` | Listar abogados (paginado) — Incluye: id, name, second_name, last_name, type, identification, year_of_birth, gender, email, address, is_active, code_inpre |
| `POST` | `/lawyers` | Crear abogado (datos personales + availabilities[int[]] + subjects[int[]]) |

#### Guards (Guardias)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/guards` | Listar guardias (paginado, filtro `?all=true`) |
| `POST` | `/guards` | Crear guardia (lawyer_id, since: datetime, until: datetime) |

#### Availabilities (Disponibilidades)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/availabilities` | Listar horarios de disponibilidad |
| `POST` | `/availabilities` | Crear disponibilidad (name, since: "08:00", until: "17:00", description?) |

#### Subjects (Materias Legales)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/subjects` | Listar materias (`?remove_pagination=true` para sin paginar) |

#### Plans (Planes de Suscripción)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/plans` | Listar planes (id, name, price, duration) |

#### Subscriptions (Suscripciones)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/subscriptions` | Listar suscripciones (id, client, plan, start_date, end_date, status) |

#### Otros Endpoints
- `CodePhone` — Códigos telefónicos
- `SubscriptionHistory` — Historial de suscripciones
- `User` — Gestión de usuario actual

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

> Última revisión: 2025-02-28

### Leyenda
- ✅ **Listo** — Backend y frontend alineados, se puede construir completo
- ⚠️ **Parcial** — Backend tiene algunos endpoints, se puede empezar con lo disponible
- ❌ **Sin backend** — No hay endpoints, requiere desarrollo backend primero o mock completo
- 🔨 **Frontend existe** — Ya hay UI construida (con mocks)

---

### Inventario de Endpoints del Backend

| Grupo | GET (listar) | POST (crear) | PUT (editar) | DELETE | Notas |
|-------|:---:|:---:|:---:|:---:|-------|
| **Auth** | `GET /verify` | `POST /login`, `POST /logout` | — | — | Completo para auth |
| **Clients** | `GET /clients` (?search=) | `POST /clients` | `PUT /clients/{id}` | — | CRUD casi completo |
| **Lawyers** | `GET /lawyers` | `POST /lawyers` | — | — | Falta update/delete |
| **Guards** | `GET /guards` (?all=true) | `POST /guards` | — | — | Falta update/delete |
| **Availabilities** | `GET /availabilities` | `POST /availabilities` | — | — | Falta update/delete |
| **Subjects** | `GET /subjects` (?remove_pagination) | — | — | — | Solo lectura |
| **Plans** | `GET /plans` | — | — | — | Solo lectura |
| **Subscriptions** | `GET /subscriptions` | — | — | — | Solo lectura |
| **SubscriptionHistory** | `GET /subscriptionHistory` | — | — | — | Solo lectura |
| **CodePhone** | `GET /code_phone` | — | — | — | Utilidad (prefijos telefónicos VE) |
| **User** | `GET /user` | — | — | — | Usuario autenticado |
| **Cases/Consultas** | — | — | — | — | ❌ **NO EXISTE** — Es el core del flujo |

---

### MÓDULOS POR CONSTRUIR (Panel Administrativo)

#### PRIORIDAD 1 — Fundación (se puede empezar YA)

| # | Módulo | Ruta | Estado Backend | Estado Frontend | Descripción |
|---|--------|------|:-:|:-:|-------------|
| 1 | **Auth Real** | `/login` | ✅ Completo | 🔨 UI existe (mock) | Integrar `POST /login` → token → NextAuth. Reemplazar credenciales hardcodeadas por llamadas reales. Crear capa `src/shared/lib/api/client.ts` con Bearer token. |
| 2 | **Capa de API** | (infraestructura) | ✅ | ❌ No existe | Crear `src/shared/lib/api/` — fetch wrapper autenticado, funciones tipadas por recurso, manejo de errores/paginación. Base para todos los módulos. |
| 3 | **Gestión de Abogados** | `/admin/lawyers` | ⚠️ GET + POST | 🔨 Página existe (mock) | Listar abogados reales, crear nuevo abogado con form (datos + availabilities[] + subjects[]). Falta: PUT update y DELETE en backend. |
| 4 | **Gestión de Clientes** | `/admin/clients` | ✅ GET + POST + PUT | ❌ No existe | **Módulo nuevo completo.** Tabla paginada con búsqueda, crear cliente, editar cliente. El backend está más avanzado aquí. |

#### PRIORIDAD 2 — Operaciones (requieren Prioridad 1)

| # | Módulo | Ruta | Estado Backend | Estado Frontend | Descripción |
|---|--------|------|:-:|:-:|-------------|
| 5 | **Gestión de Guardias** | `/admin/guards` | ⚠️ GET + POST | ❌ No existe | Calendario/tabla de guardias. Crear guardia (lawyer_id + since/until). Necesita lista de abogados (Módulo 3). |
| 6 | **Disponibilidades** | `/admin/availabilities` | ⚠️ GET + POST | ❌ No existe | ABM de franjas horarias (nombre + hora inicio/fin + descripción). Se usa al crear abogados. |
| 7 | **Materias (Subjects)** | (select dentro de otros módulos) | ⚠️ Solo GET | ❌ No existe | No necesita pantalla propia — se consume como dropdown en el form de creación de abogados y en la asignación de casos. Función: `getSubjects()`. |
| 8 | **Planes y Suscripciones** | `/admin/subscriptions` | ⚠️ Solo GET ambos | ❌ No existe | Vista de solo lectura: tabla de planes, tabla de suscripciones activas, historial de cambios. No hay mutaciones en el backend. |

#### PRIORIDAD 3 — Core del Negocio (⚠️ REQUIERE BACKEND NUEVO)

| # | Módulo | Ruta | Estado Backend | Estado Frontend | Descripción |
|---|--------|------|:-:|:-:|-------------|
| 9 | **Dashboard — Bandeja de Casos** | `/admin/dashboard` | ❌ Sin endpoints | 🔨 UI existe (mock) | **ES EL MÓDULO PRINCIPAL.** Necesita endpoints de backend que aún NO existen: listar casos, filtrar por estado, asignar abogado, cambiar prioridad/materia. Mientras tanto: mantener mock-data como referencia de la UI deseada. |
| 10 | **Detalle del Caso (Admin)** | `/admin/case/[id]` | ❌ Sin endpoints | 🔨 Página existe (mock) | Ver caso completo, historial de actividades, reasignar abogado/materia, flag needsHelp. Requiere backend de cases. |
| 11 | **Todos los Casos** | `/admin/cases` | ❌ Sin endpoints | 🔨 Página existe (mock) | Vista filtrada de todos los casos con tabs. Requiere backend de cases. |

#### PRIORIDAD 4 — Portal del Abogado (⚠️ REQUIERE BACKEND NUEVO)

| # | Módulo | Ruta | Estado Backend | Estado Frontend | Descripción |
|---|--------|------|:-:|:-:|-------------|
| 12 | **Bandeja del Abogado** | `/lawyer/dashboard` | ❌ Sin endpoints | 🔨 Página existe (mock) | Casos del abogado logueado. "Marcar como recibido". Requiere endpoint de cases filtrado por abogado. |
| 13 | **Workspace del Caso** | `/lawyer/case/[id]` | ❌ Sin endpoints | 🔨 Página existe (mock) | Agendar llamada, marcar como completada, redactar reporte, botón "Necesito Ayuda". Requiere varios endpoints de mutación de cases. |

---

### Endpoints que el Backend NECESITA crear (para Prioridad 3 y 4)

```
# Cases / Consultas (CORE)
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

# Lawyers (completar CRUD)
PUT    /api/lawyers/{id}           → Actualizar abogado
DELETE /api/lawyers/{id}           → Eliminar/desactivar abogado

# Guards (completar CRUD)
PUT    /api/guards/{id}            → Actualizar guardia
DELETE /api/guards/{id}            → Eliminar guardia
```

---

### Orden de Implementación Recomendado (Frontend)

```
Semana 1-2: Módulos 1-2 (Auth real + Capa API)
   └─ Esto desbloquea TODO lo demás

Semana 2-3: Módulos 3-4 (Abogados + Clientes)
   └─ Primeros CRUDs reales con datos del backend

Semana 3-4: Módulos 5-8 (Guardias, Disponibilidades, Materias, Suscripciones)
   └─ Completa la gestión administrativa auxiliar

Semana 4+:  Módulos 9-13 (Casos — requiere backend nuevo)
   └─ Se puede iniciar UI con mocks, conectar cuando backend esté listo
```

---

### Notas Importantes

1. **No existe endpoint de "Cases/Consultas"** — Es el vacío más crítico. Todo el flujo operativo (triaje → asignación → asesoría → cierre) depende de estos endpoints. Comunicar al equipo backend como prioridad.

2. **El frontend ya tiene UI con mocks para**: Dashboard, Cases, Case Detail (admin y lawyer). Cuando el backend cree los endpoints de cases, solo hay que reemplazar `mock-data.ts` por llamadas reales.

3. **Módulos que se pueden construir 100% hoy**: Auth real (1), Capa API (2), Clientes (4). Parcialmente: Abogados (3), Guardias (5), Disponibilidades (6).

4. **Testing:** Vitest instalado y configurado. Cada módulo nuevo debe incluir tests desde el inicio:
   - Tests unitarios para funciones de API (`src/shared/lib/api/*.test.ts`)
   - Tests de componentes con Testing Library
   - Scripts: `npm test` (watch), `npm run test:run` (CI), `npm run test:coverage`

