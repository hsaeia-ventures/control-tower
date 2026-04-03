# 1. Introducción

## ¿Qué es Task Control Tower?

**Task Control Tower** es una aplicación web de gestión de tareas diseñada para equipos de desarrollo de software. Permite al equipo organizar, rastrear y colaborar en tareas de forma ágil con una interfaz visual moderna y fluida.

## ¿Para quién es?

La aplicación está diseñada para tres roles principales dentro del equipo:

| Rol   | Descripción                    | Color identificador         |
| ----- | ------------------------------ | --------------------------- |
| **TL**  | Team Lead — Líder de equipo    | 🟣 Indigo (`#bac3ff`)       |
| **Dev** | Desarrollador                  | 🟠 Amber (`#ffb784`)        |
| **QA**  | Quality Assurance — Tester     | 🟢 Mint (`#86efac`)         |

Cada miembro del equipo tiene un avatar con sus iniciales y un color que identifica su rol, lo que permite identificar rápidamente quién está asignado a cada tarea.

## Características principales

- ✅ **Vista Lista** — Dashboard con tabla agrupada por estado, KPIs y métricas
- ✅ **Vista Kanban (Board)** — Tablero de columnas con Drag & Drop entre estados
- ✅ **Creación rápida** — Formulario ágil con atajos de teclado
- ✅ **Detalle de tarea** — Vista completa con notas, historial y URLs de referencia
- ✅ **Gestión de tópicos** — Categorías para organizar tareas (ej: "Defectos UAT", "Gestión de errores")
- ✅ **Cambio de estado en 1 click** — Chips interactivos para mover tareas entre estados
- ✅ **Búsqueda global** — Filtrado instantáneo por título, tópico o miembro
- ✅ **Indicadores de antigüedad** — Alertas visuales para tareas estancadas
- ✅ **Export / Import JSON** — Respaldo y restauración de datos
- ✅ **Persistencia local** — Los datos se guardan en tu navegador (IndexedDB)

## Estados de una tarea

Cada tarea se mueve a través de un flujo de estados:

```
To Do → In Progress → In Review → Done
                         ↕
                      Blocked
```

| Estado          | Significado                                  | Color        |
| --------------- | -------------------------------------------- | ------------ |
| **To Do**       | Pendiente, aún no iniciada                   | ⚪ Gris      |
| **In Progress** | En desarrollo activo                         | 🟠 Amber     |
| **In Review**   | Esperando revisión/validación                | 🟣 Indigo    |
| **Blocked**     | Bloqueada por dependencia externa            | 🔴 Rojo      |
| **Done**        | Completada                                   | 🟢 Verde     |

## Prioridades

| Prioridad  | Cuándo usarla                                     |
| ---------- | ------------------------------------------------- |
| **High**   | Requiere atención inmediata, bloquea otros avances |
| **Medium** | Importante pero sin urgencia extrema               |
| **Low**    | Puede esperar, mejora menor o documentación        |

---

> **Siguiente**: [Primeros pasos →](02-primeros-pasos.md)
