# 5. Búsqueda y filtros

Task Control Tower ofrece varias formas de encontrar y filtrar tareas rápidamente.

---

## Búsqueda global

### Cómo buscar

1. Haz clic en la **barra de búsqueda** en la parte superior de la pantalla
2. O usa el atajo `Ctrl + K` (o `⌘ + K` en Mac) para enfocar automáticamente el buscador
3. Escribe tu término de búsqueda
4. Los resultados se filtran **en tiempo real** con un retardo de 300ms (debounce) para mejor rendimiento

### Qué busca

La búsqueda global filtra tareas por **título**. El filtrado es **case-insensitive** (no distingue mayúsculas de minúsculas).

### Dónde aplica

La búsqueda aplica sobre la vista activa:
- Si estás en **Dashboard (Lista)**: filtra las filas de la tabla
- Si estás en **Board (Kanban)**: filtra las tarjetas en todas las columnas

### Limpiar búsqueda

- Borra el texto del campo de búsqueda
- O haz clic en el botón de limpiar (✕) dentro del campo

### En móvil

En dispositivos móviles, la búsqueda se activa tocando el ícono de búsqueda 🔍 en la barra de navegación inferior. Se desplegará un campo de búsqueda expandible.

---

## Filtros de la vista Lista

La vista **Dashboard (Lista)** ofrece filtros combinables para refinar qué tareas se muestran.

### Filtro por tópico

Ubicado debajo del encabezado del dashboard, muestra pills con todos los tópicos disponibles:

- **"Todos"** — Muestra todas las tareas (sin filtro de tópico)
- **[Nombre del tópico]** — Muestra solo tareas asignadas a ese tópico

Haz clic en un tópico para activar el filtro. El pill seleccionado se resalta en color indigo.

### Filtro por prioridad

Un selector desplegable con las opciones:

| Opción                  | Resultado                           |
| ----------------------- | ----------------------------------- |
| **Todas las prioridades** | Sin filtro de prioridad            |
| **High**                | Solo tareas de prioridad alta       |
| **Medium**              | Solo tareas de prioridad media      |
| **Low**                 | Solo tareas de prioridad baja       |

### Filtro por miembro (Owner)

Un selector desplegable con todos los miembros del equipo:

| Opción                  | Resultado                                   |
| ----------------------- | ------------------------------------------- |
| **Todos los miembros**  | Sin filtro de miembro                       |
| **[Nombre del miembro]** | Solo tareas donde está asignado ese miembro |

### Combinando filtros

Los filtros se pueden **combinar** entre sí y con la búsqueda global. Por ejemplo:

- Tópico "Defectos UAT" + Prioridad "High" → Muestra solo defectos UAT de prioridad alta
- Owner "Rafael" + Búsqueda "login" → Muestra tareas de Rafael que contengan "login" en el título

### Filtros persistentes en URL

Los filtros seleccionados se guardan como **parámetros de la URL**. Esto significa que:

- ✅ Si refrescas la página, los filtros se mantienen
- ✅ Puedes copiar la URL y compartirla con un compañero para que vea la misma vista filtrada
- ✅ Puedes usar el botón "Atrás" del navegador para volver a un filtro anterior

Ejemplo de URL con filtros:
```
/dashboard?topic=defectos-uat&priority=high&owner=rafael
```

---

## Búsqueda en Topics Manager

La página de **Topics Manager** tiene su propio buscador local que filtra los tópicos por nombre. Es independiente de la búsqueda global.

---

## Resumen de atajos de búsqueda

| Atajo                   | Acción                              |
| ----------------------- | ----------------------------------- |
| `Ctrl + K` / `⌘ + K`   | Enfocar barra de búsqueda global   |
| Escribir texto          | Filtrado en tiempo real (300ms)     |
| `Escape`                | Cerrar búsqueda móvil              |
| Borrar campo / clic ✕   | Limpiar búsqueda                   |

---

> **Anterior**: [← Vistas del Dashboard](04-vistas-dashboard.md)  
> **Siguiente**: [Temas y etiquetas →](06-temas-etiquetas.md)
