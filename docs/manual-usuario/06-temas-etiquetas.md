# 6. Temas y etiquetas (Topics)

Los **tópicos** (o temas) son categorías que agrupan tareas relacionadas. Permiten organizar el trabajo por área funcional, tipo de defecto u otra clasificación que el equipo necesite.

---

## Tópicos predeterminados

La aplicación viene con 5 tópicos precargados:

| Tópico                  | Descripción                                       |
| ----------------------- | ------------------------------------------------- |
| **Gestión de errores**  | Tareas de manejo y resolución de errores generales |
| **Defectos Diferidos**  | Defectos que se han pospuesto para resolución futura |
| **Defectos Integrales** | Defectos detectados en pruebas integrales         |
| **Defectos UAT**        | Defectos encontrados en pruebas de aceptación     |
| **Defectos F&F**        | Defectos de funcionalidad y flujo                 |

Estos tópicos se crean automáticamente la primera vez que se abre la aplicación. Pueden ser editados o eliminados según las necesidades del equipo.

---

## Topics Manager

**Ruta**: `/topics`

El Topics Manager es la página dedicada a la gestión de tópicos. Se accede desde el sidebar haciendo clic en **"Topics"**.

### Vista general

La página muestra una **grilla de tarjetas** con todos los tópicos existentes, más una tarjeta especial para crear nuevos tópicos.

### Información de cada tarjeta

Cada tarjeta de tópico muestra:

- 🏷️ **Nombre** del tópico
- 📝 **Descripción** (si tiene)
- 📊 **Contadores** — Número de tareas activas y resueltas asociadas
- 👥 **Avatares** — Stack de miembros que tienen tareas en ese tópico
- 🔗 **Botón "Explorar"** — Navega al dashboard filtrado por ese tópico

### Sección Topic Intelligence

En la parte inferior del Topics Manager se muestra una sección de **insights inteligentes**:

- 🏆 Tópico con más tareas
- 📈 Promedio de completado por tópico
- ⭐ Top performer (miembro con más tareas resueltas)

---

## Crear un nuevo tópico

### Desde el Topics Manager

1. Haz clic en la tarjeta **"+ Nuevo Tópico"** (tarjeta con borde punteado)
2. Se abrirá un formulario inline dentro de la tarjeta:
   - **Nombre del tópico** (obligatorio)
   - **Descripción** (opcional)
3. Haz clic en **"Crear"** o presiona `Enter`
4. El tópico aparecerá inmediatamente en la grilla

### Desde el formulario de creación de tarea

También puedes crear un tópico rápido mientras creas una tarea:

1. En la sección de tópicos del formulario, haz clic en **"+ Nuevo"**
2. Escribe el nombre del nuevo tópico
3. Presiona `Enter` o haz clic en ✓
4. El tópico se creará y quedará seleccionado automáticamente

---

## Eliminar un tópico

1. En el **Topics Manager**, pasa el cursor sobre la tarjeta del tópico
2. Aparecerá un ícono de **eliminar** (🗑️) en la esquina superior derecha
3. Haz clic para eliminar

> ⚠️ **Nota**: Eliminar un tópico no elimina las tareas asociadas. Las tareas simplemente dejarán de estar vinculadas a ese tópico.

---

## Asignar tópicos a una tarea

### Al crear la tarea

En el formulario de creación, haz clic en las pills de tópicos para seleccionar o deseleccionar. Puedes asignar **múltiples tópicos** a una misma tarea.

### Tópicos visibles en todas las vistas

Los tópicos asignados a una tarea se muestran como **pills de color** en:
- La tabla del Dashboard (columna "Tópicos")
- Las tarjetas del Board
- El encabezado del detalle de tarea

---

## Buscar tópicos

En el Topics Manager hay un **buscador local** en la parte superior que filtra los tópicos por nombre. Escribe para filtrar la grilla en tiempo real.

---

> **Anterior**: [← Búsqueda y filtros](05-busqueda-filtros.md)  
> **Siguiente**: [Equipo y carga →](07-equipo.md)
