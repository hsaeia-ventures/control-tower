# 3. Gestión de tareas

## Crear una tarea

### Desde el formulario completo

1. Haz clic en el botón **"+ Nueva tarea"** en la barra superior, o en el **botón flotante (+)** en la esquina inferior derecha
2. También puedes usar el atajo `Ctrl + N` (o `⌘ + N` en Mac)
3. Se abrirá el formulario de creación con los siguientes campos:

| Campo              | Obligatorio | Descripción                                          |
| ------------------ | ----------- | ---------------------------------------------------- |
| **Título**         | ✅ Sí       | Nombre descriptivo de la tarea                       |
| **Tópicos**        | No          | Categorías a las que pertenece (puedes elegir varias)|
| **Reference URLs** | No          | Enlaces a recursos relacionados (PRs, tickets, docs) |
| **Equipo**         | No          | Miembros asignados a la tarea                        |
| **Prioridad**      | ✅ Sí       | High, Medium o Low                                   |
| **Fecha límite**   | No          | Fecha de vencimiento esperada                        |

### Paso a paso para crear una tarea

1. **Escribe el título** — El campo de título tiene auto-focus. Simplemente empieza a escribir
2. **Selecciona tópicos** — Haz clic en las pills de tópicos para seleccionar/deseleccionar. Puedes crear un tópico nuevo haciendo clic en **"+ Nuevo"**
3. **Agrega URLs de referencia** — Escribe el título y la URL, luego haz clic en el botón de agregar
4. **Asigna miembros** — Los miembros están agrupados por rol (TL → Dev → QA). Haz clic en cada miembro para asignarlo. Un ✅ aparece junto a los seleccionados
5. **Elige la prioridad** — Selecciona entre High, Medium o Low
6. **Establece la fecha** (opcional) — Selecciona una fecha límite
7. **Confirma** — Haz clic en **"Initialize Task"** o usa `Ctrl + Enter`

> 💡 **Tip rápido**: Usa `Ctrl + Enter` (o `⌘ + Enter`) para enviar el formulario sin mover el ratón.

La tarea se creará con estado inicial **"To Do"** y se mostrará un toast de confirmación.

## Ver detalle de una tarea

Para ver el detalle completo de una tarea:

- En la **vista lista**: haz clic en el **nombre de la tarea** en la tabla
- En la **vista board**: haz clic en el **título de la tarjeta**

### Información del detalle

La vista de detalle se divide en **dos columnas**:

#### Columna izquierda (principal)

- **Equipo asignado** — Avatares con nombre y badge de rol
- **Notas y actividad** — Timeline cronológico con:
  - Notas manuales agregadas por miembros del equipo
  - Notas automáticas de cambio de estado (ej: `⚡ Estado: In Progress → In Review`)
  - Cada nota muestra: autor, rol, fecha/hora y contenido
- **Agregar nota** — Campo de texto para escribir una nueva nota o actualización

#### Columna derecha (acciones)

- **Cambiar estado** — Botones rápidos para cada estado posible
- **Reference URLs** — Lista de enlaces con opción de agregar más
- **Métricas mini** — Días desde creación y cantidad de notas

### Cabecera del detalle

En la parte superior se muestra:
- **ID** de la tarea (ej: `#m2abc-3df5g`)
- **Status chip** interactivo (clic para cambiar estado)
- **Badge de prioridad**
- **Fecha límite** (si tiene)
- **Título** de la tarea
- **Tópicos** asignados como pills

## Cambiar el estado de una tarea

Existen tres formas de cambiar el estado:

### 1. Desde el chip de estado (1 clic)

En la **vista lista** o en el **detalle de tarea**, haz clic en el chip de estado (ej: "To Do"). Se desplegará un menú con todos los estados disponibles. Selecciona el nuevo estado.

### 2. Desde los botones de estado en el detalle

En la vista de **detalle de tarea**, la columna derecha muestra botones para cada estado. El estado actual aparece resaltado. Haz clic en otro para cambiarlo.

### 3. Arrastrando en el tablero Kanban (Drag & Drop)

En la **vista Board**, arrastra la tarjeta de una columna a otra. El estado se actualizará automáticamente al estado de la columna de destino.

> 📝 **Nota importante**: Cada cambio de estado genera automáticamente una **nota de historial** en la tarea con el formato:  
> `⚡ Estado: [estado anterior] → [estado nuevo]`  
> Esto permite tener trazabilidad completa del ciclo de vida de cada tarea.

## Agregar notas

1. Navega al **detalle de la tarea**
2. En la sección **"Notas y actividad"**, encontrarás un campo de texto
3. Escribe tu nota o actualización
4. Haz clic en **"Add Entry"**
5. La nota aparecerá en el timeline con tu nombre, rol y marca temporal

## Agregar URLs de referencia

1. Navega al **detalle de la tarea**
2. En la sección **"Reference URLs"** de la columna derecha
3. Escribe el título y la URL del recurso
4. Haz clic en el botón de agregar
5. Para eliminar una URL, haz clic en el botón de eliminar (🗑️) junto a ella

## Eliminar una tarea

En la vista de **detalle de tarea**, busca el botón de eliminar. Se pedirá confirmación antes de proceder.

> ⚠️ **Advertencia**: La eliminación es permanente. No se puede deshacer.

---

> **Anterior**: [← Primeros pasos](02-primeros-pasos.md)  
> **Siguiente**: [Vistas del Dashboard →](04-vistas-dashboard.md)
