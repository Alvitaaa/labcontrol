# Propuesta de Stack Tecnológico: LabControl

## 1. Evaluación y Selección de Tecnologías

### A. Backend
* **Tecnología evaluada:** Node.js con Express 5 y TypeScript, ejecutado con `tsx` (en lugar de NestJS).
* **Evaluación y justificación:** Aunque NestJS ofrece una estructura modular estricta, exige aprender decoradores, inyección de dependencias y su propio sistema de módulos, y con un día de desarrollo no hay tiempo para esa curva de aprendizaje; la modularidad ya la definimos por carpetas en la arquitectura aprobada (organizando cada módulo con sus rutas, controladores y servicios). Express 5 con TypeScript y `tsx` ofrece máxima velocidad de desarrollo y simplicidad absoluta sin sobreingeniería.

### B. Persistencia (Base de Datos)
* **Tecnología evaluada:** MySQL 8.4 (en lugar de PostgreSQL o SQLite).
* **Evaluación y justificación:** Ambas bases de datos relacionales ofrecen transacciones ACID, por lo que no hay diferencia técnica sustancial para este alcance. Elegimos MySQL 8.4 porque es ampliamente conocida y la administramos con MySQL Workbench, lo cual facilita verificar y mostrar los datos en tiempo real durante la demostración del proyecto.

### C. ORM
* **Tecnología evaluada:** Prisma 7 con MySQL.
* **Evaluación y justificación:** Prisma proporciona un esquema declarativo claro (`schema.prisma`) y migraciones automáticas. *Configuración de Prisma 7 con MySQL (según la documentación oficial): se usa el archivo prisma.config.ts en la raíz para la conexión y las migraciones; el generador es prisma-client (el cliente se genera en código TypeScript); para MySQL se conecta con el adapter @prisma/adapter-mariadb, que también funciona con MySQL; requiere Node.js 20.19 o superior y TypeScript 5.4 o superior.*.

### D. Frontend
* **Tecnología evaluada:** HTML, CSS y JavaScript estáticos consumiendo la API mediante `fetch`, servidos directamente por el mismo servidor Express utilizando `express.static` (sin utilizar plantillas EJS ni Handlebars).
* **Evaluación y justificación:** El frontend serán archivos estáticos puros para mantener una única aplicación unificada sin compiladores ni dependencias de frameworks pesados, consumiendo el backend mediante peticiones asíncronas (`fetch`).

### E. Seguridad
* **Tecnología evaluada:** JSON Web Tokens (JWT) y `bcrypt`.
* **Evaluación y justificación:** `bcrypt` para el cifrado seguro de credenciales y `JWT` para la autenticación sin estado, validando los roles correspondientes (`ADMIN`, `ENCARGADO`, `DOCENTE`, `ALUMNO`).

### F. Pruebas
* **Tecnología evaluada:** Postman.
* **Evaluación y justificación:** Herramienta estándar para probar y validar cada uno de los endpoints de la API REST del backend de manera directa.

### G. Infraestructura
* **Tecnología evaluada:** Sin Docker ni Kubernetes.
* **Evaluación y justificación:** No hay servicios que aislar ni servidores remotos donde desplegar, ya que la aplicación se ejecuta de forma local.

---

## 2. Tabla Resumen del Stack Tecnológico

| Capa / Componente | Tecnología Seleccionada | Función Principal | Ventajas |
| :--- | :--- | :--- | :--- |
| **Backend** | **Node.js + Express 5 + TypeScript (`tsx`)** | Servidor API REST y enrutamiento modular. | Ligero, rápido, sin curvas de aprendizaje complejas. |
| **Base de Datos** | **MySQL 8.4** | Almacenamiento relacional persistente (ACID). | Sólido, compatible con MySQL Workbench para revisión visual. |
| **ORM** | **Prisma 7** | Mapeo objeto-relacional y migraciones de BD. | Esquema declarativo y tipeo seguro automático. |
| **Frontend** | **HTML5, CSS3, JavaScript (Estático)** | Interfaz de usuario servida con `express.static`. | Sin compiladores ni frameworks, consumo vía `fetch`. |
| **Seguridad** | **JWT y bcrypt** | Autenticación basada en tokens y hashing de contraseñas. | Control estricto de sesiones y roles de usuario. |
| **Pruebas** | **Postman** | Verificación y pruebas de endpoints de la API. | Validación rápida de flujos HTTP. |
| **Infraestructura** | **Ejecución Local (Node.js)** | Entorno de ejecución de la aplicación. | Cero sobrecarga de despliegue. |

---

## 3. Integración de Tecnologías
1. **Frontend estático:** Se aloja en la carpeta pública del proyecto y es servido por Express mediante `express.static`. Las vistas envían peticiones HTTP mediante `fetch` al servidor.
2. **Backend Express 5:** Recibe las peticiones en las rutas modulares, procesa la lógica en los servicios correspondientes y valida la seguridad con JWT y `bcrypt`.
3. **Prisma 7 & MySQL 8.4:** Prisma actúa como capa de acceso a datos conectándose a MySQL 8.4, ejecutando transacciones atómicas para garantizar la integridad en los préstamos, inventario e historial.

---

## 4. Decisión del equipo y justificación
Aceptamos de la propuesta Node.js, Prisma, JWT y bcrypt, HTML/CSS/JS sin framework y la ausencia de Docker y Kubernetes. Rechazamos NestJS y usamos Express: aunque NestJS trae estructura modular, exige aprender decoradores, inyección de dependencias y su sistema de módulos, y con un día de desarrollo no hay tiempo para esa curva; la modularidad ya la definimos por carpetas en la arquitectura aprobada (rutas, controlador y servicio por módulo). Rechazamos PostgreSQL y usamos MySQL: la propia propuesta indica que ambas ofrecen transacciones ACID, por lo que no hay diferencia técnica para este alcance; elegimos MySQL porque lo administramos con MySQL Workbench, que facilita revisar los datos en la demostración. Rechazamos las plantillas EJS o Handlebars: el frontend serán archivos estáticos que consumen la API con fetch, servidos por el mismo servidor, para mantener una sola aplicación sin compilación de frontend.
