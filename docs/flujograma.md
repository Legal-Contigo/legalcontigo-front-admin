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

## 8. Próximos Pasos (TODO)

- [ ] Integrar autenticación real con backend (`POST /api/login` → token → NextAuth Credentials)
- [ ] Reemplazar mock-data por llamadas reales a la API
- [ ] Implementar capa de servicios (`src/shared/lib/api/`) para fetch al backend
- [ ] Agregar `loading.tsx` y `error.tsx` en cada segmento de ruta
- [ ] Implementar gestión de abogados real (CRUD `/api/lawyers`)
- [ ] Implementar gestión de guardias (CRUD `/api/guards`)
- [ ] Agregar gestión de clientes (CRUD `/api/clients`)
- [ ] Implementar gestión de materias y disponibilidades
- [ ] Agregar gestión de suscripciones y planes
- [ ] Notificaciones push (cuando abogado escala caso)
- [ ] Estado "En Guardia" toggle para abogados

