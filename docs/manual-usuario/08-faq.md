# 8. Preguntas frecuentes (FAQ)

## General

### ¿Dónde se guardan mis datos?

Los datos se almacenan **localmente en tu navegador** usando IndexedDB, una base de datos integrada en todos los navegadores modernos. Esto significa:

- ✅ No necesitas conexión a internet para usar la aplicación
- ✅ Tus datos son privados y no se envían a ningún servidor
- ⚠️ Si borras los datos del navegador (caché, historial), **perderás tus tareas**
- ⚠️ Los datos son específicos de cada navegador. Si usas Chrome y Firefox, cada uno tendrá sus propios datos

### ¿Cómo hago un respaldo de mis datos?

Usa la función **Export JSON**:

1. En el sidebar, haz clic en **"Export JSON"** (ícono ⬇️)
2. Se descargará un archivo `.json` con todas tus tareas y tópicos
3. Guarda este archivo en un lugar seguro

### ¿Cómo restauro mis datos desde un respaldo?

Usa la función **Import JSON**:

1. En el sidebar, haz clic en **"Import JSON"** (ícono ⬆️)
2. Selecciona el archivo `.json` que exportaste anteriormente
3. Los datos se cargarán en la aplicación

> ⚠️ **Importante**: La importación reemplaza los datos actuales. Asegúrate de exportar primero si tienes datos que no quieres perder.

### ¿Puedo usar la aplicación en el celular?

Sí. La aplicación es **responsive** y se adapta a pantallas pequeñas:

- El sidebar se convierte en un menú hamburguesa
- Aparece una barra de navegación inferior con 5 iconos
- Las columnas del Board se desplazan horizontalmente
- Los formularios se adaptan a ancho completo

### ¿Necesito crear una cuenta?

No. La aplicación **no requiere registro ni login**. Funciona directamente al abrir la URL.

---

## Tareas

### ¿Puedo asignar una tarea a múltiples personas?

Sí. Al crear o editar una tarea, puedes seleccionar **tantos miembros como necesites**. Todos aparecerán en el avatar stack de la tarea.

### ¿Puedo asignar múltiples tópicos a una tarea?

Sí. Una tarea puede pertenecer a **varios tópicos** simultáneamente. Simplemente selecciona todos los tópicos relevantes al crear la tarea.

### ¿Qué pasa cuando cambio el estado de una tarea?

Cada cambio de estado genera automáticamente una **nota de historial** con:
- El estado anterior y el nuevo
- La fecha y hora del cambio
- El formato: `⚡ Estado: [anterior] → [nuevo]`

Esto queda registrado en el timeline de notas del detalle de la tarea.

### ¿Qué significan los bordes de color en las tareas?

Son **indicadores de antigüedad** que alertan sobre tareas estancadas:

| Borde           | Significado                              |
| --------------- | ---------------------------------------- |
| Borde amber     | Sin actualizar entre 3 y 6 días         |
| Borde rojo      | Sin actualizar 7 o más días             |
| Sin borde extra | Tarea actualizada recientemente o "Done" |

### ¿Puedo eliminar una tarea?

Sí, desde la vista de detalle de la tarea. La eliminación es **permanente** y no se puede deshacer.

### ¿Puedo editar el título de una tarea después de crearla?

El título se muestra en la vista de detalle. Consulta con tu equipo si la edición inline está habilitada en la versión actual.

---

## Board (Kanban)

### ¿Cómo arrastro una tarjeta?

1. Haz **clic sostenido** sobre la tarjeta (el cursor cambia a ✊)
2. **Arrastra** la tarjeta hacia la columna de destino
3. **Suelta** la tarjeta
4. El estado se actualiza automáticamente

### ¿Puedo mover una tarea de "To Do" directamente a "Done"?

Sí. El Drag & Drop funciona entre **cualquier par de columnas**. No hay restricciones de flujo.

### ¿Por qué algunas tarjetas se ven más transparentes?

Las tarjetas con estado **"Done"** se muestran con **opacidad reducida** y el título **tachado** para diferenciarlas visualmente de las tareas activas.

---

## Tópicos

### ¿Qué pasa si elimino un tópico que tiene tareas?

Las tareas asociadas **no se eliminan**. Simplemente dejan de estar vinculadas a ese tópico. Las tareas seguirán existiendo normalmente.

### ¿Puedo crear un tópico desde el formulario de creación de tarea?

Sí. En la sección de tópicos del formulario, haz clic en **"+ Nuevo"**, escribe el nombre y presiona `Enter`. El tópico se creará y quedará seleccionado automáticamente.

### ¿Los tópicos iniciales se pueden eliminar?

Sí. Los 5 tópicos predeterminados se pueden eliminar como cualquier otro tópico creado por el usuario.

---

## Rendimiento y compatibilidad

### ¿Qué navegadores son compatibles?

La aplicación funciona en todos los navegadores modernos:

| Navegador       | Versión mínima recomendada |
| --------------- | -------------------------- |
| Google Chrome   | 90+                        |
| Mozilla Firefox | 90+                        |
| Microsoft Edge  | 90+                        |
| Safari          | 15+                        |

### ¿Cuántas tareas puedo tener?

No hay un límite duro. La aplicación usa IndexedDB que puede manejar **miles de registros** sin problemas. El rendimiento depende principalmente de tu dispositivo.

### ¿Los datos se sincronizan entre dispositivos?

No. Los datos se almacenan localmente en cada navegador. Para transferir datos entre dispositivos, usa la función de **Export/Import JSON**.

---

## Atajos de teclado — Referencia rápida

| Atajo                       | Acción                                |
| --------------------------- | ------------------------------------- |
| `Ctrl + K` / `⌘ + K`       | Enfocar barra de búsqueda            |
| `Ctrl + N` / `⌘ + N`       | Crear nueva tarea                     |
| `Ctrl + Enter` / `⌘ + Enter` | Enviar formulario de creación       |
| `Escape`                    | Cerrar menús/paneles                  |

---

> **Anterior**: [← Equipo y carga](07-equipo.md)  
> **Volver al índice**: [← Inicio](../README.md)
