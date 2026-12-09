# Matriz de actores y responsabilidades

## Actores del sistema

### Actores principales
1. **ADMIN**
   - **Responsabilidad:** Gestión global de la plataforma, administración de cuentas de usuario y control del catálogo de inventario.
   - **Operaciones:** Registrar, actualizar y dar de baja equipos; habilitar o dar de baja equipos dañados; administrar usuarios y roles; consultar reportes de historial.
   - **Permisos:** Acceso total a inventario, usuarios y reportes.

2. **ENCARGADO**
   - **Responsabilidad:** Control de la operación diaria del laboratorio, revisión y autorización o rechazo de solicitudes, y ejecución de entregas y devoluciones de equipos.
   - **Operaciones:** Revisar solicitudes pendientes; aprobar o rechazar solicitudes; registrar entregas validando disponibilidad y límites; registrar devoluciones y reportar daños; consultar disponibilidad y reportes de historial.
   - **Permisos:** Gestión de préstamos, entregas, devoluciones y consulta de inventario e historial.

3. **DOCENTE**
   - **Responsabilidad:** Solicitar recursos para actividades académicas y cumplir con las normas de devolución y plazos.
   - **Operaciones:** Solicitar préstamos de equipos; consultar el estado de sus propias solicitudes y préstamos; consultar disponibilidad en tiempo real.
   - **Permisos:** Acceso al módulo de solicitudes propias y consulta de disponibilidad.

4. **ALUMNO**
   - **Responsabilidad:** Solicitar recursos para prácticas o proyectos académicos, responsabilizándose de su uso y devolución oportuna.
   - **Operaciones:** Solicitar préstamos de equipos; consultar el estado de sus propias solicitudes y préstamos; consultar disponibilidad en tiempo real.
   - **Permisos:** Acceso al módulo de solicitudes propias y consulta de disponibilidad.

### Actores secundarios
5. **El Sistema**
   - **Responsabilidad:** Ejecutar validaciones automáticas de negocio y control de estados.
   - **Operaciones:** Calcular préstamos vencidos comparando fechas al consultar; bloquear automáticamente nuevas solicitudes si el usuario supera el límite de 2 préstamos activos, tiene préstamos vencidos o daños pendientes; registrar automáticamente en el historial cada cambio de estado.
   - **Permisos:** Procesos de backend con privilegios de sistema.

## Matriz de actores contra módulos funcionales

| Módulos funcionales | ADMIN | ENCARGADO | DOCENTE | ALUMNO |
| :--- | :---: | :---: | :---: | :---: |
| **Autenticación y usuarios** | Completo (CRUD) | Lectura / Propio | Propio | Propio |
| **Inventario** | Completo (CRUD, bajas, habilitar dañados) | Lectura / Consulta | Lectura / Consulta | Lectura / Consulta |
| **Solicitudes de préstamo** | Consulta | Autorizar / Rechazar | Crear / Consultar propias | Crear / Consultar propias |
| **Entregas y devoluciones** | Consulta | Registrar entrega / devolución / daños | N/A | N/A |
| **Historial de movimientos** | Historial completo | Historial completo | N/A | N/A |

## Conflictos de permisos y responsabilidades

(a) **Solicitud y autorización:** El encargado no puede solicitar préstamos, por lo tanto no puede autorizarse a sí mismo; docentes y alumnos no pueden autorizar solicitudes de préstamo.
(b) **Cambio de estado de equipos:** El encargado solo marca un equipo como dañado al recibirlo y solo el administrador lo habilita o lo da de baja.
(c) **Cierre de préstamo:** Solo el encargado cierra un préstamo, al registrar la devolución.
(d) **Privacidad de solicitudes:** Un usuario solo ve y consulta sus propias solicitudes, nunca las de otros.
(e) **Bloqueo operacional:** El sistema bloquea de forma automática nuevas solicitudes por límite de préstamos activos (máximo 2), préstamos vencidos o daños pendientes.

## Respuestas del equipo a las preguntas de gobernanza

- ¿Faltan actores? Cline omitió los actores secundarios; agregamos "El Sistema". Con los cuatro roles y el sistema se cubre el alcance de un día.
- ¿Existen responsabilidades duplicadas? Administrador y encargado podían cambiar el estado de los equipos; se separó: el encargado solo marca dañado al recibir, solo el administrador habilita o da de baja.
- ¿Un alumno puede modificar la solicitud de otro? No. Solo ve y consulta las suyas; el sistema valida que el solicitante sea el usuario que inició sesión.
- ¿Quién puede cerrar un préstamo? Solo el encargado, al registrar la devolución.
- ¿Qué operaciones requieren autorización? Todo préstamo requiere autorización del encargado antes de la entrega; habilitar equipos dañados, dar de baja equipos y administrar usuarios requiere el rol ADMIN.

## Decisión del equipo
El encargado de laboratorio autoriza las solicitudes (y no el docente) porque conoce el estado real del inventario y se evita un paso intermedio en un sistema de alcance reducido.

