# Propuesta de Arquitectura: LabControl

## 1. Alternativas de Arquitectura

### Alternativa 1: Arquitectura Monolítica Modular
* **Funcionamiento general:** Toda la aplicación (Frontend, Lógica de Negocio y Capa de Datos) se construye y despliega como una única unidad ejecutable. Los módulos funcionales se organizan en carpetas o paquetes independientes dentro del mismo proyecto, compartiendo el mismo espacio de memoria y proceso.
* **Componentes principales:** Capa de Presentación (Vistas web), Controladores, Servicios de Negocio y Acceso a Datos.
* **Comunicación entre componentes:** Llamadas a métodos directos en memoria entre clases y módulos.
* **Ventajas:** Simplicidad extrema, facilidad de depuración local, despliegue en un solo paso y código centralizado ideal para equipos pequeños.
* **Desventajas:** Menor aislamiento estricto si no se respetan rigurosamente los límites de paquetes.
* **Complejidad de implementación:** Baja.
* **Posibilidades de crecimiento:** Moderada; permite escalar verticalmente y refactorizar hacia microservicios en el futuro.
* **Necesidades de infraestructura:** Un único servidor web/aplicaciones y una base de datos relacional.

### Alternativa 2: Arquitectura Cliente-Servidor Organizada por Capas (N-Tier)
* **Funcionamiento general:** Se desacopla físicamente el Cliente (Frontend) del Servidor (Backend API REST). El servidor procesa las peticiones mediante capas estrictas: Presentación (API), Negocio y Datos.
* **Componentes principales:** Cliente Web, Servidor Backend API REST y Gestor de Base de Datos Relacional.
* **Comunicación entre componentes:** Comunicación HTTP / HTTPS asíncrona mediante JSON (REST API).
* **Ventajas:** Clara separación de responsabilidades entre interfaz y lógica, y reutilización de la API.
* **Desventajas:** Mayor sobrecarga inicial de configuración (CORS, gestión de tokens JWT, múltiples proyectos de cliente y servidor).
* **Complejidad de implementación:** Media.
* **Posibilidades de crecimiento:** Alta para separar equipos de frontend y backend.
* **Necesidades de infraestructura:** Servidor backend, almacenamiento estático para frontend y base de datos relacional.

### Alternativa 3: Arquitectura Basada en Microservicios
* **Funcionamiento general:** El sistema se divide en servicios pequeños, independientes y autónomos desplegados por separado (Autenticación, Inventario, Préstamos, Reportes), comunicados mediante red.
* **Componentes principales:** API Gateway, múltiples microservicios independientes y bases de datos aisladas.
* **Comunicación entre componentes:** HTTP/gRPC o colas de mensajes.
* **Ventajas:** Aislamiento total de fallos y escalabilidad independiente por servicio.
* **Desventajas:** Complejidad arquitectónica masiva, sobrecarga operacional y problemas de consistencia de datos.
* **Complejidad de implementación:** Muy Alta.
* **Posibilidades de crecimiento:** Ilimitada para grandes empresas.
* **Necesidades de infraestructura:** Contenedores (Docker), orquestadores (Kubernetes), múltiples bases de datos y monitoreo distribuido.

---
## 2. Diagrama de Arquitectura Actualizado

```mermaid
graph TD
    subgraph Actores ["Actores"]
        A[ADMIN]
        B[ENCARGADO]
        C[DOCENTE]
        D[ALUMNO]
    end

    subgraph Monolito ["Aplicación LabControl (Monolito)"]
        Web[Interfaz Web]
        
        subgraph ModAuth ["Módulo Autenticación"]
            RA[Rutas] --> CA[Controlador]
            CA --> SA[Servicio]
        end

        subgraph ModInv ["Módulo Inventario"]
            RI[Rutas] --> CI[Controlador]
            CI --> SI[Servicio]
        end

        subgraph ModPrest ["Módulo Préstamos"]
            RP[Rutas] --> CP[Controlador]
            CP --> SP[Servicio]
        end

        subgraph ModHist ["Módulo Historial"]
            RH[Rutas] --> CH[Controlador]
            CH --> SH[Servicio]
        end

        Web --> RA
        Web --> RI
        Web --> RP
        Web --> RH
    end

    A -->|HTTP| Web
    B -->|HTTP| Web
    C -->|HTTP| Web
    D -->|HTTP| Web

    SA --> DB[(Base de Datos Relacional)]
    SI --> DB
    SP --> DB
    SH --> DB
```
## 3. Análisis sobre Microservicios

1. **¿Qué servicios independientes necesitaríamos realmente?**
   Cuatro servicios: Autenticación y Usuarios, Inventario, Préstamos y Devoluciones, y Reportes e Historial.
2. **¿Qué datos administraría cada servicio?**
   * Auth Service: Usuarios, roles y credenciales.
   * Inventory Service: Equipos, categorías y estados operativos.
   * Loan Service: Solicitudes y préstamos activos/vencidos.
   * Audit/History Service: Logs inmutables de cambios de estado.
3. **¿Cómo se comunicarían?**
   Mediante llamadas HTTP REST sincrónicas o broker de mensajes.
4. **¿Qué sucede si uno de ellos deja de funcionar?**
   El flujo institucional completo se detiene (nadie puede solicitar ni entregar equipos), rompiendo la disponibilidad.
5. **¿Necesitaríamos un API Gateway?**
   Sí, para enrutar peticiones, centralizar autenticación y evitar problemas de CORS.
6. **¿Vale la pena la complejidad para este proyecto?**
   No. Con un alcance de un día, multiplica innecesariamente la complejidad técnica y operativa.

---

## 4. Recomendación y Justificación
La **Arquitectura Monolítica Modular** es la recomendación óptima. Garantiza velocidad de desarrollo, transacciones atómicas para reglas de negocio críticas (límite de 2 préstamos, disponibilidad de equipos) y simplicidad absoluta de despliegue en un entorno local para un proyecto de 1 día.

---

## 5. Decisión del equipo y justificación
Aceptamos la arquitectura monolítica modular. El flujo de préstamos debe validar en una sola operación el estado del equipo, el límite de préstamos del usuario y el registro del historial; en un monolito eso se resuelve en una sola transacción de base de datos.El sistema corre en una sola computadora, sin infraestructura de despliegue. Cada módulo (autenticación, inventario, préstamos, historial) queda separado por carpetas, lo que permite repartir el trabajo sin interferirnos. Rechazamos los microservicios porque requerirían cuatro servicios, un API Gateway y comunicación por red, y porque si Préstamos o Inventario falla se detiene todo el flujo; la complejidad no se justifica. Rechazamos la arquitectura cliente-servidor con frontend y API separados porque agrega configuración de CORS y dos proyectos sin beneficio para un frontend de pocas pantallas; de ella tomamos la separación por capas dentro de cada módulo. No usaremos Docker ni Kubernetes porque no hay servicios que aislar ni servidores donde desplegar.


---

