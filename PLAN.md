# 🗼 Task Control Tower — Plan de Desarrollo

> **Aplicación Angular 21 de gestión de tareas "vitaminada"** con diseño "Digital Obsidian", persistencia IndexedDB, Drag & Drop, y avatares por rol.
> Fecha de creación del plan: 30 de marzo de 2026.

---

## Principios de desarrollo

- **Fases secuenciales**, pero ítems dentro de cada fase se desarrollan **en paralelo**.
- **Tests inmediatos**: cada servicio y componente incluye sus tests (Vitest + Testing Library) como parte de la misma tarea, no como fase separada.
- **Standalone components** y **signals** como patrón principal de Angular 21.
- **Persistencia local** con IndexedDB (vía `idb`).
- **Diseño fiel** a los mockups de la carpeta `.agents/stitch/`.

---

## Equipo y roles

| Miembro  | Rol | Color de avatar          |
| -------- | --- | ------------------------ |
| JesúsC   | TL  | 🟣 Indigo (`#bac3ff`)   |
| JesúsG   | Dev | 🟠 Amber (`#ffb784`)    |
| Rafael   | Dev | 🟠 Amber (`#ffb784`)    |
| Xavier   | Dev | 🟠 Amber (`#ffb784`)    |
| SebasH   | Dev | 🟠 Amber (`#ffb784`)    |
| SebasM   | Dev | 🟠 Amber (`#ffb784`)    |
| Sianko   | Dev | 🟠 Amber (`#ffb784`)    |
| Eduardo  | Dev | 🟠 Amber (`#ffb784`)    |
| Matías   | QA  | 🟢 Mint (`#86efac`)     |
| Javiera  | QA  | 🟢 Mint (`#86efac`)     |
| David    | QA  | 🟢 Mint (`#86efac`)     |

---

## Tópicos iniciales

- Gestión de errores
- Defectos Diferidos
- Defectos Integrales
- Defectos UAT
- Defectos F&F

---

## Fase 0 — Fundamentos y Design System

### 0.1 Instalar dependencias

- `@angular/cdk` (Drag & Drop para Kanban)
- `idb` (wrapper liviano de IndexedDB)
- Google Fonts en `src/index.html`: Manrope, Inter, Material Symbols Outlined

### 0.2 Tokens de diseño

Configurar en `src/styles.css` custom properties CSS con la paleta del `.agents/stitch/indigo_kinetic/DESIGN.md`:

| Token                         | Valor     | Uso                             |
| ----------------------------- | --------- | ------------------------------- |
| `--surface-container-lowest`  | `#060e20` | Sidebar, inputs                 |
| `--surface`                   | `#0b1326` | Fondo principal                 |
| `--surface-container`         | `#171f33` | Cards, filas                    |
| `--surface-container-highest` | `#2d3449` | Hover, elevación                |
| `--primary`                   | `#bac3ff` | Acentos, CTAs                   |
| `--primary-container`         | `#4453a7` | Gradientes CTA                  |
| `--tertiary`                  | `#ffb784` | In Progress, prioridad media    |
| `--error`                     | `#ef4444` | Blocked, prioridad alta         |
| `--success`                   | `#86efac` | Done                            |
| `--on-surface`                | `#dae2fd` | Texto principal (nunca #FFFFFF) |
| `--secondary-container`       | `#3a4a5f` | Tags de tópico                  |
| `--role-tl`                   | `#bac3ff` | Avatar TL                       |
| `--role-dev`                  | `#ffb784` | Avatar Dev                      |
| `--role-qa`                   | `#86efac` | Avatar QA                       |

Tipografía: Manrope para headlines, Inter para body/UI.

### 0.3 Layout shell

Crear `LayoutComponent` con:

- Sidebar fijo izquierdo (w-64, `surface-container-lowest`)
- Top nav bar (search, quick add, notificaciones, avatar usuario)
- `<router-outlet>` en área de contenido
- Bottom nav responsive para móvil (5 iconos)

Referencia visual: estructura común en todos los mockups HTML.

### 0.4 Rutas

Definir en `src/app/app.routes.ts`:

| Ruta         | Componente        | Descripción            |
| ------------ | ----------------- | ---------------------- |
| `/dashboard` | DashboardListPage | Vista lista (default)  |
| `/board`     | DashboardBoardPage| Vista kanban           |
| `/tasks/new` | TaskCreatePage    | Formulario de creación |
| `/tasks/:id` | TaskDetailPage    | Detalle de tarea       |
| `/topics`    | TopicsManagerPage | Gestor de tópicos      |
| `**`         | redirect → `/dashboard` |                  |

**Tests fase 0**: Verificar que el layout renderiza sidebar, nav y router-outlet. Verificar navegación entre rutas.

---

## Fase 1 — Modelo de Datos

### 1.1 Interfaces — `src/app/models/`

**`task.model.ts`**

```typescript
Task {
  id: string
  title: string
  status: TaskStatus
  topicIds: string[]
  ownerIds: string[]
  dueDate?: string          // ISO 8601
  priority: Priority
  notes: Note[]
  referenceUrls: ReferenceUrl[]
  createdAt: string         // ISO 8601
  updatedAt: string         // ISO 8601
}

TaskStatus = 'todo' | 'in-progress' | 'in-review' | 'blocked' | 'done'
Priority = 'high' | 'medium' | 'low'
Note { id, content, authorId, createdAt }
ReferenceUrl { id, title, url }
```

**`topic.model.ts`**

```typescript
Topic { id, name, description?, icon?, color? }
```

**`team.model.ts`**

```typescript
TeamMember { id, name, shortName, role: 'TL' | 'Dev' | 'QA' }
Role = 'TL' | 'Dev' | 'QA'
```

### 1.2 Datos precargados — `src/app/data/`

- `team.data.ts` → constante `TEAM_MEMBERS` con los 11 miembros, cada uno con su rol.
- `topics.data.ts` → constante `DEFAULT_TOPICS` con los 5 tópicos iniciales.
- `status.data.ts` → mapeo de estados a colores y labels para los chips.

**Tests fase 1**: Verificar que las constantes tienen los datos correctos, que los tipos compilan correctamente.

---

## Fase 2 — Servicios y Persistencia

### 2.1 StorageService — `src/app/services/storage.service.ts`

- Abstracción CRUD genérica sobre IndexedDB usando `idb`.
- DB name: `task-control-tower-db`, version: 1.
- Object stores: `tasks`, `topics`.
- Métodos: `getAll<T>`, `getById<T>`, `put<T>`, `delete`, `clear`.
- Inicialización automática al inyectar el servicio.

### 2.2 TaskService — `src/app/services/task.service.ts`

- Signal store reactivo: `tasks = signal<Task[]>([])`.
- Carga inicial desde IndexedDB → sincroniza en memoria.
- Métodos:
  - `addTask(task)` — genera ID (uuid o timestamp-based), asigna `createdAt`/`updatedAt`.
  - `updateTask(id, partial)` — actualiza `updatedAt`.
  - `deleteTask(id)`.
  - `updateStatus(id, newStatus)` — además genera nota automática de historial: `"Estado: X → Y"` con timestamp.
  - `addNote(taskId, content, authorId)` — genera `createdAt` automático.
  - `addReferenceUrl(taskId, title, url)`.
  - `addOwner(taskId, memberId)` / `removeOwner(taskId, memberId)`.
- Computed signals: `tasksByStatus`, `tasksByTopic(topicId)`, `tasksByOwner(ownerId)`, `filteredTasks(query)`.

### 2.3 TopicService — `src/app/services/topic.service.ts`

- Signal store: `topics = signal<Topic[]>([])`.
- Carga desde IndexedDB, precarga `DEFAULT_TOPICS` si la DB está vacía.
- Métodos: `addTopic`, `updateTopic`, `deleteTopic`.
- Computed: `topicsWithTaskCount` → enriquece cada tópico con la cantidad de tareas asociadas (depende de `TaskService`).

**Tests fase 2**: CRUD completo de cada servicio, verificar sincronización signal ↔ IndexedDB, verificar que `updateStatus` genera nota de historial, verificar computed signals.

---

## Fase 3 — Componentes Compartidos

Crear en `src/app/components/`. Todos son standalone components.

| Componente              | Descripción                                                                                        |
| ----------------------- | -------------------------------------------------------------------------------------------------- |
| `AvatarComponent`       | Círculo con iniciales, fondo según rol (TL=indigo, Dev=amber, QA=mint), halo `#0b1326`, tooltip.   |
| `AvatarStackComponent`  | Stack overlap -0.5rem, muestra hasta 3 + badge "+N".                                               |
| `StatusChipComponent`   | Pill con dot de color + dropdown inline para cambio rápido de estado (1 click).                     |
| `TopicTagComponent`     | Pill `secondary-container`, texto del tópico.                                                      |
| `PriorityBadgeComponent`| Badge High/Medium/Low con color correspondiente.                                                   |
| `RoleBadgeComponent`    | Badge pequeño "TL"/"Dev"/"QA" con color de rol.                                                    |
| `SearchBarComponent`    | Input glassmorphism, emite query con debounce 300ms.                                               |
| `QuickAddFabComponent`  | FAB flotante bottom-right con gradiente, navega a `/tasks/new`.                                    |
| `NoteEntryComponent`    | Textarea + botón "Add Entry", emite `{ content, authorId }`.                                       |
| `UrlListComponent`      | Lista de URLs + input para agregar con validación.                                                  |
| `KpiCardComponent`      | Card de métrica (valor, label, trend icon/text).                                                   |
| `EmptyStateComponent`   | Placeholder con icono y CTA para cuando no hay datos.                                              |
| `ConfirmToastComponent` | Snackbar efímero (auto-dismiss 3s) para feedback no intrusivo.                                     |

**Tests fase 3**: Cada componente con test de renderizado, test de inputs/outputs, test de interacción (click en StatusChip abre dropdown, etc.).

---

## Fase 4 — Vistas Principales

### 4.1 Dashboard Lista — `src/app/pages/dashboard-list/`

**Referencia**: `.agents/stitch/dashboard_de_tareas_vista_lista/code.html`

- Tabla de tareas agrupada por status (secciones colapsables).
- Columnas: Nombre | Status (chip clickable) | Tópicos (tags) | Owners (avatar stack por rol) | Fecha | Prioridad.
- Filtros: por tópico, por owner, por prioridad (combinables).
- KPIs footer: Total Tasks, Tareas activas, % completadas, Tareas por persona.
- FAB "Quick Add" flotante.

### 4.2 Dashboard Kanban — `src/app/pages/dashboard-board/`

**Referencia**: `.agents/stitch/dashboard_minimalista_de_tareas/code.html`

- Columnas: To Do | In Progress | In Review | Blocked | Done.
- Cards con: topic tag, título, status dot, avatar stack.
- CDK Drag & Drop entre columnas → actualiza estado automáticamente.
- Toggle lista ↔ kanban en el header (comparten filtros).
- Cards "Done" con estilo desaturado (opacity reducida, line-through en título).

### 4.3 Formulario de Creación — `src/app/pages/task-create/`

**Referencia**: `.agents/stitch/formulario_de_creaci_n_ultra_minimalista_con_urls/code.html`

- Input título: Manrope text-2xl, auto-focus, underline-on-focus.
- Selector tópico: pills seleccionables + botón "+ Nuevo" (inline input para crear tópico rápido).
- Reference URLs: input + botón agregar, lista editable.
- Asignación miembros: chips agrupados por rol (sección TL → Dev → QA), avatar con color de rol, seleccionados con `bg-role/10 + border`.
- Prioridad: selector de 3 pills (High/Medium/Low).
- Fecha: date picker opcional.
- Footer: "Discard" + "Initialize Task" (CTA gradiente).
- Atajo: `Ctrl+Enter` para submit rápido.

### 4.4 Detalle de Tarea — `src/app/pages/task-detail/`

**Referencia**: `.agents/stitch/detalle_de_tarea_ultra_minimalista_con_buscador/code.html`

- Header: ID auto (#TCT-001), título editable inline, status indicator, fecha.
- Layout 2 columnas (8/4):
  - **Izquierda**: Equipo asignado (avatar + nombre + `RoleBadge`), sección de notas (timeline con autor, rol badge, timestamp, contenido), input de nueva nota.
  - **Derecha**: Quick Status buttons (ToDo, InProgress, InReview, Blocked, Done — el activo resaltado), Reference URLs con input para agregar, métricas mini (días desde creación, cantidad de notas).
- Botón "Complete Task" CTA.

### 4.5 Gestor de Tópicos — `src/app/pages/topics-manager/`

**Referencia**: `.agents/stitch/gestor_de_t_picos/code.html`

- Grid bento (12-col) de topic cards:
  - Card "Nuevo Tópico": borde dashed, icono +, form inline (nombre + descripción) al hacer click.
  - Cards existentes: nombre, contadores vivos (tareas activas/resueltas vía computed), avatares de contributors, botones "Link Task" / "Explorar".
- Buscador y filtros en header.
- Sección "Topic Intelligence": insights textuales (tópico con más tareas, promedio de completado, top performer).

**Tests fase 4**: Cada página con test de renderizado, test de integración con servicios (mock), test de filtros, test de navegación.

---

## Fase 5 — Interacciones y UX Ágil

### 5.1 Cambio de estado en 1 click

- `StatusChipComponent` al hacer click despliega dropdown posicionado (CDK Overlay o posicionamiento CSS).
- Seleccionar estado → `TaskService.updateStatus()` → toast de confirmación.
- Funciona igual en lista, kanban y detalle.

### 5.2 Drag & Drop Kanban

- `cdkDropList` por columna, `cdkDrag` por card.
- `cdkDropListDropped` → `TaskService.updateStatus()` con el estado de la columna destino.
- Animación suave de transición.

### 5.3 Creación rápida

- FAB y "Quick Add" en nav → navegan a `/tasks/new`.
- Auto-focus en campo título.
- `Ctrl+Enter` como atajo de submit.
- Tras crear → toast de confirmación + navegar al dashboard.

### 5.4 Búsqueda global

- `SearchBarComponent` en top nav → filtra por título, tópico o nombre de miembro.
- Usa computed signal con debounce 300ms.
- Resultados se reflejan en la vista activa (lista o kanban).
- Atajo `Ctrl+K` para focus en buscador.

### 5.5 Toasts no intrusivos

- Servicio `ToastService` con signal de mensajes.
- `ConfirmToastComponent` renderizado en el layout shell.
- Auto-dismiss 3s, apilable, con icono de tipo (success/info/warning).

**Tests fase 5**: Test de interacción de StatusChip (click → dropdown → selección), test de drag & drop (mock CDK), test de búsqueda (input → resultados filtrados), test de toast lifecycle.

---

## Fase 6 — Mejoras Avanzadas

### 6.1 Dashboard de carga por persona

- Vista o sección en `/dashboard` que muestra barras por miembro del equipo.
- Cada barra segmentada por estado (colores de status).
- Permite al TL identificar desbalances de carga.

### 6.2 Filtros persistentes en URL

- Los filtros aplicados (tópico, owner, prioridad, estado) se serializan como query params.
- Al navegar y volver, los filtros se restauran.
- Permite compartir URLs con filtros específicos.

### 6.3 Historial automático de cambios

- Cada `updateStatus` genera una nota automática: `"⚡ Estado: In Progress → In Review"`.
- La nota queda en el timeline del detalle con timestamp y autor del cambio.
- Permite trazabilidad completa del ciclo de vida de cada tarea.

### 6.4 Atajos de teclado

- `Ctrl+N` → nueva tarea.
- `Ctrl+K` → focus en búsqueda global.
- `Escape` → cerrar dropdowns/modales.
- `↑/↓` → navegar entre tareas en la lista.

### 6.5 Export / Import JSON

- Botón en Settings o sidebar para exportar todas las tareas y tópicos a JSON.
- Opción de importar un JSON para restaurar (útil como backup manual).

### 6.6 Indicadores de antigüedad

- Tareas sin actualización > 3 días → borde sutil `tertiary` (warning).
- Tareas sin actualización > 7 días → borde `error` (alerta).
- Visible en lista y kanban como ring animado sutil.

**Tests fase 6**: Test de serialización/deserialización de filtros en URL, test de export/import JSON, test de cálculo de antigüedad.

---

## Estructura de carpetas objetivo

```
src/app/
├── components/
│   ├── avatar/
│   ├── avatar-stack/
│   ├── status-chip/
│   ├── topic-tag/
│   ├── priority-badge/
│   ├── role-badge/
│   ├── search-bar/
│   ├── quick-add-fab/
│   ├── note-entry/
│   ├── url-list/
│   ├── kpi-card/
│   ├── empty-state/
│   └── confirm-toast/
├── data/
│   ├── team.data.ts
│   ├── topics.data.ts
│   └── status.data.ts
├── layout/
│   └── layout.component.ts (+ .html, .css, .spec.ts)
├── models/
│   ├── task.model.ts
│   ├── topic.model.ts
│   └── team.model.ts
├── pages/
│   ├── dashboard-list/
│   ├── dashboard-board/
│   ├── task-create/
│   ├── task-detail/
│   └── topics-manager/
├── services/
│   ├── storage.service.ts
│   ├── task.service.ts
│   ├── topic.service.ts
│   └── toast.service.ts
├── app.config.ts
├── app.routes.ts
├── app.ts
├── app.html
└── app.css
```

---

## Dependencias a instalar

```bash
npm install @angular/cdk idb
```

---

## Referencias de diseño

Todos los mockups están en `.agents/stitch/`:

- **Design System**: `indigo_kinetic/DESIGN.md`
- **Dashboard Lista**: `dashboard_de_tareas_vista_lista/code.html`
- **Dashboard Kanban**: `dashboard_minimalista_de_tareas/code.html`
- **Detalle de Tarea**: `detalle_de_tarea_ultra_minimalista_con_buscador/code.html`
- **Formulario Creación**: `formulario_de_creaci_n_ultra_minimalista_con_urls/code.html`
- **Gestor de Tópicos**: `gestor_de_t_picos/code.html`
