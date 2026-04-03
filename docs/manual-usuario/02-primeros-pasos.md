# 2. Primeros pasos

## Acceso a la aplicación

Task Control Tower es una aplicación web. Para acceder:

1. Abre tu navegador (se recomienda **Chrome**, **Firefox** o **Edge** actualizado)
2. Navega a la URL donde está desplegada la aplicación
3. La aplicación se abrirá directamente en el **Dashboard** (vista lista)

> 💡 **No requiere registro ni login.** Los datos se almacenan localmente en tu navegador mediante IndexedDB.

## Interfaz general

La aplicación tiene una estructura de tres zonas principales:

```
┌──────────────┬──────────────────────────────────────────┐
│              │  🔍 Barra de búsqueda     [ + Nueva ]   │
│   SIDEBAR    ├──────────────────────────────────────────┤
│              │                                          │
│  📋 Dashboard│         ÁREA DE CONTENIDO                │
│  📊 Board    │                                          │
│  🏷️ Topics   │     (Aquí se muestran las vistas)        │
│              │                                          │
│  ⬇️ Export   │                                          │
│  ⬆️ Import   │                                          │
└──────────────┴──────────────────────────────────────────┘
```

### Sidebar (panel izquierdo)

El panel lateral izquierdo es la navegación principal. Contiene:

| Elemento         | Icono | Acción                                      |
| ---------------- | ----- | ------------------------------------------- |
| **Dashboard**    | 📋    | Abre la vista lista de tareas               |
| **Board**        | 📊    | Abre la vista tablero Kanban                |
| **Topics**       | 🏷️    | Abre el gestor de tópicos                   |
| **Export JSON**   | ⬇️    | Descarga un archivo JSON con todos los datos |
| **Import JSON**   | ⬆️    | Importa datos desde un archivo JSON          |

El enlace de la sección activa se resalta visualmente para que siempre sepas dónde estás.

### Barra superior

En la parte superior encontrarás:

- **Barra de búsqueda** — Filtra tareas en tiempo real
- **Botón de nueva tarea** — Acceso rápido a la creación

### Botón flotante (FAB)

En la esquina inferior derecha hay un botón flotante con el símbolo **+** que te lleva directamente a crear una nueva tarea.

## Versión móvil

En dispositivos móviles la interfaz se adapta:

- El **sidebar** se convierte en un **menú hamburguesa** en la parte superior
- Aparece una **barra de navegación inferior** con los accesos principales: Dashboard, Board, Topics, Búsqueda y Nueva tarea
- El botón de búsqueda abre un campo expandible

## Atajos de teclado

Puedes usar estos atajos para navegar más rápido:

| Atajo                      | Acción                               |
| -------------------------- | ------------------------------------ |
| `Ctrl + K` (o `⌘ + K`)    | Enfocar la barra de búsqueda global |
| `Ctrl + N` (o `⌘ + N`)    | Crear una nueva tarea               |
| `Ctrl + Enter` (o `⌘ + ↵`) | Enviar formulario de creación rápida |
| `Escape`                   | Cerrar menús o paneles abiertos     |

---

> **Anterior**: [← Introducción](01-introduccion.md)  
> **Siguiente**: [Gestión de tareas →](03-gestion-tareas.md)
