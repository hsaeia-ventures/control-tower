# 7. Equipo y carga de trabajo

Task Control Tower está diseñado para gestionar el trabajo de un equipo fijo. Los miembros del equipo vienen preconfigurados en la aplicación.

---

## Miembros del equipo

| Miembro    | Iniciales | Rol   | Color de avatar           |
| ---------- | --------- | ----- | ------------------------- |
| JesúsC     | JC        | TL    | 🟣 Indigo (`#bac3ff`)    |
| JesúsG     | JG        | Dev   | 🟠 Amber (`#ffb784`)     |
| Rafael     | RF        | Dev   | 🟠 Amber (`#ffb784`)     |
| Xavier     | XV        | Dev   | 🟠 Amber (`#ffb784`)     |
| SebasH     | SH        | Dev   | 🟠 Amber (`#ffb784`)     |
| SebasM     | SM        | Dev   | 🟠 Amber (`#ffb784`)     |
| Sianko     | SK        | Dev   | 🟠 Amber (`#ffb784`)     |
| Eduardo    | ED        | Dev   | 🟠 Amber (`#ffb784`)     |
| Matías     | MT        | QA    | 🟢 Mint (`#86efac`)      |
| Javiera    | JV        | QA    | 🟢 Mint (`#86efac`)      |
| David      | DV        | QA    | 🟢 Mint (`#86efac`)      |

## Roles

| Rol   | Responsabilidad                                        | Color           |
| ----- | ------------------------------------------------------ | --------------- |
| **TL** | Team Lead — Coordina al equipo, prioriza y supervisa  | 🟣 Indigo       |
| **Dev** | Developer — Desarrolla y resuelve las tareas         | 🟠 Amber        |
| **QA** | Quality Assurance — Valida y verifica las soluciones  | 🟢 Mint         |

---

## Avatares

Cada miembro tiene un **avatar circular** con sus iniciales y el color correspondiente a su rol. Esto permite identificar rápidamente quién está asignado y en qué rol en cualquier parte de la aplicación.

### Avatar individual

Se muestra en:
- Formulario de creación (selección de miembros)
- Detalle de tarea (equipo asignado)
- Notas de actividad (autor de la nota)

### Avatar stack (agrupado)

Cuando hay varios miembros asignados, se muestra un **stack de avatares** superpuestos:
- Se muestran hasta **3 avatares** visibles
- Si hay más, aparece un badge **"+N"** indicando cuántos miembros adicionales hay
- Visible en las filas de la tabla del Dashboard y en las tarjetas del Board

---

## Carga de trabajo

### Barras de carga por persona

En la **vista Dashboard (Lista)**, debajo de los KPIs, se muestra un gráfico de **barras horizontales de carga de trabajo**:

```
JesúsC  ████████████████░░░░░░  (8 tareas)
Rafael  ████████████░░░░░░░░░░  (6 tareas)
SebasH  ████████░░░░░░░░░░░░░░  (4 tareas)
Matías  ██████░░░░░░░░░░░░░░░░  (3 tareas)
...
```

Cada barra está **segmentada por estado** con los colores correspondientes:

| Segmento     | Color           | Significado               |
| ------------ | --------------- | ------------------------- |
| Gris         | ⚪ `#8f909e`    | Tareas en To Do           |
| Amber        | 🟠 `#ffb784`    | Tareas In Progress        |
| Indigo       | 🟣 `#bac3ff`    | Tareas In Review          |
| Rojo         | 🔴 `#ef4444`    | Tareas Blocked            |
| Verde        | 🟢 `#86efac`    | Tareas Done               |

### Utilidad para el Team Lead

Las barras de carga permiten al TL:

- 📊 **Identificar desbalances** — Si un miembro tiene muchas más tareas que otros
- 🔴 **Detectar bloqueos** — Segmentos rojos indican tareas bloqueadas
- ✅ **Medir productividad** — Proporción de tareas completadas por persona
- ⚖️ **Redistribuir trabajo** — Tomar decisiones informadas sobre asignación

---

## Asignar miembros a una tarea

### Durante la creación

En el formulario de creación, los miembros se muestran **agrupados por rol**:

1. **TL** — Team Leads
2. **Dev** — Desarrolladores
3. **QA** — Quality Assurance

Haz clic en un miembro para asignarlo. Un icono ✅ indica que está seleccionado. Haz clic de nuevo para deseleccionarlo.

### Filtrar por miembro

En la vista Dashboard (Lista), usa el filtro **"Todos los miembros"** para seleccionar un miembro específico y ver solo sus tareas asignadas.

---

> **Anterior**: [← Temas y etiquetas](06-temas-etiquetas.md)  
> **Siguiente**: [Preguntas frecuentes →](08-faq.md)
