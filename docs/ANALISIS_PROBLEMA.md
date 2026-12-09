# Análisis del Sistema y Propuesta de Arquitectura Funcional: LabControl (Versión Final Aprobada)

## 1. Descripción formal del problema
En nuestra institución educativa no existe un mecanismo centralizado para administrar el inventario ni controlar el préstamo de laptops, proyectores, cables, herramientas y otros recursos de los laboratorios universitarios. Actualmente, las solicitudes, autorizaciones, entregas y devoluciones se realizan de manera informal, lo que dificulta conocer qué equipos están disponibles, quién los tiene prestados, quién autorizó el préstamo y en qué condiciones fueron devueltos.

## 2. Objetivo general del sistema
Desarrollar una aplicación web centralizada para la administración del inventario y el control de préstamos de recursos en los laboratorios universitarios, asegurando la trazabilidad de los movimientos y el estado de los equipos.

## 3. Objetivos específicos
* **Centralizar el catálogo de activos:** Mantener un inventario digital estructurado de todos los equipos y recursos disponibles en los laboratorios.
* **Gestionar el flujo operativo:** Digitalizar las solicitudes de préstamo, autorizaciones, entregas y recepciones de equipos.
* **Garantizar la trazabilidad:** Registrar cada movimiento y cambio de estado de los recursos y usuarios.
* **Controlar accesos por roles:** Delimitar claramente las funciones de administrador, encargado de laboratorio, docente y alumno.

## 4. Alcance inicial del proyecto (Desarrollo en 1 día)
* **Módulos incluidos:**
  * Gestión de Usuarios y Autenticación (Roles: Administrador, Encargado de Laboratorio, Docente, Alumno).
  * Gestión de Inventario (Altas, bajas, modificaciones y estados de los equipos).
  * Módulo de Préstamos y Devoluciones (Solicitud por parte de alumno/docente, autorización/rechazo por parte del encargado de laboratorio, entrega y devolución con registro de estado físico).
  * Consulta de solicitudes y préstamos propios para alumnos y docentes.
  * Reporte de Historial de movimientos (altas, préstamos, entregas, devoluciones y daños) por equipo y por usuario.
* **Fuera del alcance inicial:**
  * Códigos QR y de barras.
  * Tableros e indicadores avanzados en tiempo real.
  * Reporte de "equipos más solicitados".
  * Aplicación móvil nativa (se usará la interfaz web adaptable).
