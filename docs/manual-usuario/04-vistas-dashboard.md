# 4. Vistas del Dashboard

Task Control Tower ofrece dos vistas para visualizar las tareas: **Lista** y **Tablero Kanban (Board)**. Ambas comparten los mismos datos y filtros, solo cambia la forma de presentarlos.

Puedes alternar entre ambas vistas usando el **toggle List/Board** que aparece en la esquina superior derecha del dashboard.

---

## Vista Lista (Dashboard)

**Ruta**: `/dashboard`

La vista lista muestra todas las tareas en una **tabla agrupada por estado**. Es ideal para tener una visión general rápida y detallada de todo el proyecto.

### Estructura de la tabla

Cada sección corresponde a un estado y muestra las tareas en formato de filas con las siguientes columnas:

| Columna       | Contenido                                          |
| ------------- | -------------------------------------------------- |
| **Nombre**    | Título de la tarea (clic para ir al detalle)       |
| **Status**    | Chip de estado interactivo (clic para cambiar)     |
| **Tópicos**   | Pills con las categorías asignadas                 |
| **Owners**    | Stack de avatares agrupados por rol                |
| **Fecha**     | Fecha límite (si tiene)                            |
| **Prioridad** | Badge de prioridad (High / Medium / Low)           |

### Secciones colapsables

Las tareas se agrupan por estado en el orden:
1. **To Do**
2. **In Progress**
3. **In Review**
4. **Blocked**
5. **Done**

Cada sección muestra un indicador con el número de tareas que contiene.

### KPIs y métricas

En la parte inferior del dashboard se muestran tarjetas con métricas clave:

| KPI                  | Descripción                                    |
| -------------------- | ---------------------------------------------- |
| **Total Tasks**      | Número total de tareas en el sistema           |
| **Active Tasks**     | Tareas que no están en "Done"                  |
| **Completion %**     | Porcentaje de tareas completadas               |
| **Carga por persona**| Distribución visual de tareas por miembro      |

### Barras de carga de trabajo

Debajo de los KPIs se muestra un gráfico de barras horizontales que representa la **carga de trabajo por miembro del equipo**. Cada barra está segmentada por estado usando los colores correspondientes, lo que permite identificar rápidamente:

- Quién tiene más tareas asignadas
- Cuántas tareas bloqueadas tiene cada persona
- El balance de carga entre miembros

### Indicadores de antigüedad

Las tareas que llevan tiempo sin actualizarse se destacan visualmente:

| Condición                      | Indicador visual                |
| ------------------------------ | ------------------------------- |
| Sin actualizar **3–6 días**    | ⚠️ Borde amber (advertencia)   |
| Sin actualizar **7+ días**     | 🔴 Borde rojo (alerta)         |
| Tareas en estado **"Done"**    | Sin indicador (están resueltas) |

### Estado vacío

Si no hay tareas creadas, se mostrará un **estado vacío** con un mensaje invitándote a crear tu primera tarea y un botón directo para hacerlo.

---

## Vista Tablero Kanban (Board)

**Ruta**: `/board`

La vista board muestra las tareas organizadas en **columnas** por estado. Es la vista ideal para una gestión ágil visual, similar a herramientas como Trello o Jira.

### Columnas

El tablero tiene 5 columnas, una por cada estado:

```
┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
│  TO DO   │ │IN PROGRESS│ │IN REVIEW │ │ BLOCKED  │ │   DONE   │
│    (3)   │ │    (2)   │ │    (1)   │ │    (1)   │ │    (4)   │
│          │ │          │ │          │ │          │ │          │
│ ┌──────┐ │ │ ┌──────┐ │ │ ┌──────┐ │ │ ┌──────┐ │ │ ┌──────┐ │
│ │ Card │ │ │ │ Card │ │ │ │ Card │ │ │ │ Card │ │ │ │ Card │ │
│ └──────┘ │ │ └──────┘ │ │ └──────┘ │ │ └──────┘ │ │ └──────┘ │
│ ┌──────┐ │ │ ┌──────┐ │ │          │ │          │ │ ┌──────┐ │
│ │ Card │ │ │ │ Card │ │ │          │ │          │ │ │ Card │ │
│ └──────┘ │ │ └──────┘ │ │          │ │          │ │ └──────┘ │
└──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘
```

Cada columna muestra:
- **Encabezado** con dot de color, nombre del estado y conteo de tareas
- **Tarjetas** apiladas verticalmente

### Tarjetas (Cards)

Cada tarjeta muestra:
- 🏷️ **Tópicos** como pills de color
- 📝 **Título** de la tarea (clic para ir al detalle)
- 🎯 **Badge de prioridad** (High / Medium / Low)
- 👥 **Stack de avatares** de los miembros asignados

#### Estilos especiales de las tarjetas:

| Estado del card    | Estilo visual                                    |
| ------------------ | ------------------------------------------------ |
| Normal             | Fondo oscuro, borde sutil                        |
| Hover              | Borde indigo, sombra elevada                     |
| **Done**           | Opacidad reducida (50%), título tachado           |
| Antigüedad 3+ días | Borde amber de advertencia                      |
| Antigüedad 7+ días | Borde rojo de alerta                            |

### Drag & Drop

La funcionalidad estrella del tablero es el **arrastrar y soltar**:

1. **Toma** una tarjeta haciendo clic sostenido sobre ella (el cursor cambia a ✊)
2. **Arrastra** la tarjeta a la columna de destino
3. **Suelta** la tarjeta en la columna deseada
4. El estado se actualiza automáticamente y se genera una nota de historial

> 💡 El Drag & Drop funciona entre cualquier columna. Puedes mover una tarea de "To Do" directamente a "Done" o de "Blocked" a "In Progress".

### Scroll horizontal

En pantallas pequeñas, las columnas se desplazan horizontalmente. Usa scroll horizontal o arrastra para navegar entre columnas.

---

## Comparativa de vistas

| Característica         | Vista Lista             | Vista Board (Kanban)    |
| ---------------------- | ----------------------- | ----------------------- |
| Organización           | Tabla con filas         | Columnas con tarjetas   |
| Cambio de estado       | Clic en chip de estado  | Drag & Drop + clic      |
| KPIs y métricas        | ✅ Sí                   | ❌ No                   |
| Carga de trabajo       | ✅ Barras por persona   | ❌ No                   |
| Indicadores antigüedad | ✅ Sí                   | ✅ Sí                   |
| Filtros                | ✅ Tópico, prioridad, owner | Respeta búsqueda global |
| Mejor para…            | Visión general, reportes | Gestión ágil diaria     |

---

> **Anterior**: [← Gestión de tareas](03-gestion-tareas.md)  
> **Siguiente**: [Búsqueda y filtros →](05-busqueda-filtros.md)
