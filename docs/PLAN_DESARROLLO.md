# Plan de Desarrollo: LabControl

## Tabla de Endpoints de la API REST

| Método | Ruta | Rol Permitido | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Público | Autenticación de usuario y emisión de token JWT. |
| `GET` | `/api/users` | `ADMIN` | Listar usuarios del sistema. |
| `POST` | `/api/users` | `ADMIN` | Crear nuevo usuario. |
| `PUT` | `/api/users/:id` | `ADMIN` | Actualizar rol o estado de un usuario. |
| `GET` | `/api/equipment` | Todos (`ADMIN`, `ENCARGADO`, `DOCENTE`, `ALUMNO`) | Listar y consultar disponibilidad de equipos. |
| `POST` | `/api/equipment` | `ADMIN` | Registrar nuevo equipo en el inventario. |
| `PUT` | `/api/equipment/:id` | `ADMIN` | Actualizar equipo, dar de baja o habilitar dañado. |
| `GET` | `/api/loans/my` | `DOCENTE`, `ALUMNO` | Consultar solicitudes y préstamos propios (`RF08`). |
| `POST` | `/api/loans` | `DOCENTE`, `ALUMNO` | Solicitar un préstamo de recurso. |
| `GET` | `/api/loans/pending` | `ENCARGADO` | Listar solicitudes pendientes de autorización. |
| `PUT` | `/api/loans/:id/authorize` | `ENCARGADO` | Aprobar o rechazar solicitud de préstamo. |
| `PUT` | `/api/loans/:id/deliver` | `ENCARGADO` | Registrar entrega física de equipo aprobado. |
| `PUT` | `/api/loans/:id/return` | `ENCARGADO` | Registrar devolución, cierre de préstamo e incidencia de daño. |
| `GET` | `/api/history` | `ADMIN`, `ENCARGADO` | Consultar historial de movimientos por equipo o usuario. |

---

## Fase 1: Base de Datos, Configuración y Seed (Tareas 1 y 2)

### Tarea 1: Inicialización del Proyecto y Configuración de Prisma con MySQL 8.4
* **Identificador:** `T01`
* **Descripción:** Configurar el entorno de Node.js con TypeScript, Express 5, `tsx`, el cliente y la instancia de Prisma 7 conectada a MySQL 8.4 mediante el adaptador correspondiente, junto con el servidor y la aplicación base.
* **Archivos que deberán crearse o modificarse:** `package.json`, `tsconfig.json`, `src/server.ts`, `src/app.ts`, `src/lib/prisma.ts`, `.env`, `.env.example`, `.gitignore`.
* **Dependencias:** Ninguna.
* **Resultado esperado:** Estructura base del proyecto levantando el servidor Express y conectado a MySQL.
* **Criterios para considerar terminada la tarea:** El servidor inicia correctamente sin errores en consola y conecta con la base de datos.
* **Pruebas que deberán realizarse:** Ejecutar `npm run dev` y verificar respuesta HTTP en la raíz del servidor.

### Tarea 2: Creación del Esquema de Base de Datos y Seed Inicial
* **Identificador:** `T02`
* **Descripción:** Definir en `schema.prisma` las entidades `User`, `Equipment`, `Loan` (con campos de descripción de daño integrados) e `History`. Crear el script `prisma/seed.ts` para poblar la base de datos con un usuario por cada rol (`ADMIN`, `ENCARGADO`, `DOCENTE`, `ALUMNO`) y equipos de prueba para permitir las pruebas de autenticación y flujo operativo.
* **Archivos que deberán crearse o modificarse:** `prisma/schema.prisma`, `prisma/seed.ts`, `package.json`.
* **Dependencias:** `T01`.
* **Resultado esperado:** Base de datos migrada en MySQL y poblada con datos de prueba iniciales mediante seed.
* **Criterios para considerar terminada la tarea:** Ejecución exitosa de `npx prisma db seed` y visualización de registros en MySQL Workbench.
* **Pruebas que deberán realizarse:** Verificar en Prisma Studio o MySQL Workbench la existencia de los usuarios y equipos iniciales.

---

## Fase 2: Backend Modular (Tareas 3, 4, 5, 6 y 7)

### Tarea 3: Módulo de Autenticación, Seguridad y Gestión de Usuarios
* **Identificador:** `T03`
* **Descripción:** Implementar el endpoint de inicio de sesión (`/api/auth/login`) con `bcrypt` y `JWT` (sin registro público). Añadir los endpoints de administración de usuarios exclusivos para el rol `ADMIN` (crear, listar, cambiar rol y desactivar). Incluir middleware de verificación de roles y tokens.
* **Archivos que deberán crearse o modificarse:** `src/modules/auth/auth.routes.ts`, `src/modules/auth/auth.controller.ts`, `src/modules/auth/auth.service.ts`, `src/modules/users/user.routes.ts`, `src/modules/users/user.controller.ts`, `src/modules/users/user.service.ts`, `src/middlewares/auth.middleware.ts`.
* **Dependencias:** `T02`.
* **Resultado esperado:** Autenticación funcional por tokens JWT y gestión completa de usuarios por el administrador.
* **Criterios para considerar terminada la tarea:** El login emite un token válido y los endpoints de usuarios restringen el acceso según los roles.
* **Pruebas que deberán realizarse:** Casos positivos de login por rol; casos negativos (401 sin token, 403 con rol no autorizado en endpoints de administración). Exportar colección a `postman/labcontrol_auth.json`.

### Tarea 4: Módulo de Gestión de Inventario
* **Identificador:** `T04`
* **Descripción:** Implementar rutas, controlador y servicio para que el `ADMIN` registre, actualice, dé de baja y habilite equipos dañados, y para que todos los roles consulten el catálogo y la disponibilidad. Cada alta, baja o cambio de estado escribe un registro en `History` dentro de la misma transacción.
* **Archivos que deberán crearse o modificarse:** `src/modules/inventory/inventory.routes.ts`, `src/modules/inventory/inventory.controller.ts`, `src/modules/inventory/inventory.service.ts`, `src/app.ts`.
* **Dependencias:** `T03`.
* **Resultado esperado:** Endpoints `GET/POST /api/equipment` y `PUT /api/equipment/:id` funcionando y restringidos por rol.
* **Criterios para considerar terminada la tarea:** El `ADMIN` crea, actualiza, da de baja y habilita equipos; cualquier rol autenticado puede listar el catálogo con su estado; cada cambio queda en `History`.
* **Pruebas que deberán realizarse:** Casos positivos en Postman con el token de `ADMIN`; casos negativos: 401 sin token y 403 cuando `ENCARGADO`, `DOCENTE` o `ALUMNO` intentan crear, actualizar o dar de baja un equipo. Exportar la colección a `postman/`.

### Tarea 5: Módulo de Solicitudes de Préstamo y Reglas de Negocio
* **Identificador:** `T05`
* **Descripción:** Implementar que `DOCENTE` y `ALUMNO` soliciten préstamos y consulten sus propias solicitudes (RF08), y que el `ENCARGADO` liste las pendientes y las autorice o rechace. Aplicar las reglas de negocio: máximo 2 préstamos activos por usuario, solo se solicita un equipo en estado disponible, bloqueo si el usuario tiene préstamos vencidos o daños pendientes, y estado vencido calculado al consultar (fecha límite contra fecha actual). Cada cambio de estado escribe en `History`.
* **Archivos que deberán crearse o modificarse:** `src/modules/loans/loan.routes.ts`, `src/modules/loans/loan.controller.ts`, `src/modules/loans/loan.service.ts`, `src/app.ts`.
* **Dependencias:** `T03`, `T04`.
* **Resultado esperado:** Endpoints `POST /api/loans`, `GET /api/loans/my`, `GET /api/loans/pending` y `PUT /api/loans/:id/authorize` funcionando.
* **Criterios para considerar terminada la tarea:** Una solicitud válida queda en estado pendiente; el `ENCARGADO` puede aprobarla o rechazarla; el sistema rechaza solicitudes que incumplan las reglas; un usuario solo ve sus propias solicitudes.
* **Pruebas que deberán realizarse:** Casos positivos de solicitud y autorización; casos negativos: tercera solicitud activa, equipo no disponible, usuario con préstamo vencido, 403 si un `ALUMNO` intenta autorizar, y que un usuario no pueda ver solicitudes de otro.

### Tarea 6: Módulo de Entregas y Devoluciones
* **Identificador:** `T06`
* **Descripción:** Implementar las operaciones exclusivas del `ENCARGADO` para registrar la entrega de un préstamo autorizado y la devolución. La entrega cambia el equipo a prestado; la devolución cierra el préstamo y deja el equipo disponible o, si hay daño (con descripción), en estado dañado. Cada operación se ejecuta en una transacción de Prisma que actualiza préstamo, equipo e `History`.
* **Archivos que deberán crearse o modificarse:** `src/modules/loans/loan.routes.ts`, `src/modules/loans/loan.controller.ts`, `src/modules/loans/loan.service.ts` (ampliación).
* **Dependencias:** `T05`.
* **Resultado esperado:** Endpoints `PUT /api/loans/:id/deliver` y `PUT /api/loans/:id/return` funcionando.
* **Criterios para considerar terminada la tarea:** Solo se entrega un préstamo autorizado; al devolver con daño el equipo queda dañado y no se puede volver a prestar hasta que el `ADMIN` lo habilite; todo cambio queda en `History`.
* **Pruebas que deberán realizarse:** Flujo completo solicitud, autorización, entrega y devolución en Postman; devolución con daño; casos negativos: entregar un préstamo no autorizado y 403 cuando un rol distinto de `ENCARGADO` intenta entregar o recibir.

### Tarea 7: Módulo de Historial de Movimientos
* **Identificador:** `T07`
* **Descripción:** Implementar la consulta de solo lectura del historial de movimientos (alta, préstamo, entrega, devolución, daño), filtrada por equipo y por usuario, para `ADMIN` y `ENCARGADO`.
* **Archivos que deberán crearse o modificarse:** `src/modules/history/history.routes.ts`, `src/modules/history/history.controller.ts`, `src/modules/history/history.service.ts`, `src/app.ts`.
* **Dependencias:** `T04`, `T05`, `T06`.
* **Resultado esperado:** Endpoint `GET /api/history` con filtros por equipo y por usuario.
* **Criterios para considerar terminada la tarea:** Los movimientos generados en T04, T05 y T06 aparecen en la consulta, ordenados por fecha.
* **Pruebas que deberán realizarse:** Consultas filtradas en Postman por equipo y por usuario; caso negativo: 403 para `DOCENTE` y `ALUMNO`.

---

## Fase 3: Frontend e Integración (Tareas 8, 9 y 10)

### Tarea 8: Interfaz de Alumno y Docente (con estrategia de integración)
* **Identificador:** `T08`
* **Descripción:** Construir en HTML, CSS y JavaScript estáticos las vistas de login, catálogo con disponibilidad, solicitud de préstamo y "mis solicitudes". Estrategia de integración con el backend: el frontend se sirve con `express.static` desde el mismo origen que la API (sin CORS); el token JWT se guarda en `localStorage` y se envía en el header `Authorization: Bearer`; ante errores 401 o 403 se limpia la sesión y se redirige al login; un archivo común centraliza las llamadas con `fetch`.
* **Archivos que deberán crearse o modificarse:** `public/login.html`, `public/catalogo.html`, `public/mis-solicitudes.html`, `public/js/api.js`, `public/js/auth.js`, `public/css/style.css`, `src/app.ts`.
* **Dependencias:** `T03`, `T04`, `T05`.
* **Resultado esperado:** Un alumno o docente inicia sesión, consulta equipos, solicita un préstamo y ve el estado de sus solicitudes desde el navegador.
* **Criterios para considerar terminada la tarea:** Las vistas funcionan con los datos del seed, muestran los mensajes de error de las reglas de negocio y se adaptan a pantallas pequeñas.
* **Pruebas que deberán realizarse:** Prueba manual en el navegador con el usuario `ALUMNO` y el `DOCENTE` del seed; verificar que sin sesión se redirige al login.

### Tarea 9: Interfaz de Encargado y Administrador
* **Identificador:** `T09`
* **Descripción:** Construir las vistas del `ENCARGADO` (solicitudes pendientes, autorizar o rechazar, registrar entrega y devolución, reportar daño) y del `ADMIN` (inventario, usuarios e historial), con el mismo mecanismo de integración de T08.
* **Archivos que deberán crearse o modificarse:** `public/encargado.html`, `public/admin.html`, `public/js/encargado.js`, `public/js/admin.js`, `public/css/style.css`.
* **Dependencias:** `T06`, `T07`, `T08`.
* **Resultado esperado:** El encargado opera el flujo completo de préstamos y el administrador gestiona inventario y usuarios desde el navegador.
* **Criterios para considerar terminada la tarea:** Cada rol solo ve las pantallas que le corresponden y las acciones reflejan el cambio en la base de datos.
* **Pruebas que deberán realizarse:** Prueba manual con los usuarios `ENCARGADO` y `ADMIN` del seed; verificar que un `ALUMNO` no puede abrir las vistas de encargado ni de administrador.

### Tarea 10: Pruebas de Extremo a Extremo y Manual de Instalación
* **Identificador:** `T10`
* **Descripción:** Ejecutar el flujo completo (solicitud, autorización, entrega, devolución con daño, habilitación e historial) desde el navegador y desde Postman, exportar la colección de Postman y redactar el manual de instalación.
* **Archivos que deberán crearse o modificarse:** `postman/labcontrol.postman_collection.json`, `README.md`.
* **Dependencias:** `T09`.
* **Resultado esperado:** Sistema integrado, probado y documentado, listo para la demostración.
* **Criterios para considerar terminada la tarea:** Las ocho demostraciones que pide el profesor funcionan sin errores críticos; el README permite instalar y ejecutar el sistema desde cero (requisitos, clonar, instalar dependencias, `.env`, migraciones, seed y arranque).
* **Pruebas que deberán realizarse:** Ejecutar la colección completa de Postman, incluidos los casos negativos de permisos, y seguir el README en una carpeta limpia.

---

## Revisión del equipo

* **El plan corresponde a la arquitectura aprobada:** Sí. Cada módulo (autenticación y usuarios, inventario, préstamos, historial) se organiza en rutas, controlador y servicio dentro de `src/modules`, en un solo proyecto con Express, Prisma y MySQL, como lo define el monolito modular y el stack aprobados.
* **No existen tareas innecesarias:** Sí. Las 10 tareas salen de los requerimientos y de la matriz de actores; no hay Docker, microservicios ni funciones fuera del alcance de un día.
* **Las tareas son pequeñas y verificables:** Sí. Cada tarea tiene archivos, criterios de terminada y pruebas concretas, y se puede probar por separado con Postman o en el navegador.
* **Frontend y backend tienen estrategia de integración:** Sí. Se define en T08: mismo origen sin CORS, token JWT en `localStorage` enviado en `Authorization`, y manejo de errores 401 y 403.
* **Las pruebas están contempladas:** Sí. Cada tarea incluye casos positivos y negativos de permisos (401 y 403) con Postman, y T10 hace la validación de extremo a extremo.
