# Propuesta de Arquitectura: LabControl

## 1. Análisis de Viabilidad: ¿Microservicios en LabControl?

1. **¿Qué servicios independientes necesitaríamos realmente?**
   Si se fragmentara en microservicios, requeriríamos al menos 4 servicios:
   * *Servicio de Autenticación y Usuarios* (Gestión de credenciales y roles `ADMIN`, `ENCARGADO`, `DOCENTE`, `ALUMNO`).
   * *Servicio de Inventario* (Altas, bajas, estados del equipo como disponible/dañado).
   * *Servicio de Préstamos y Devoluciones* (Solicitudes, autorizaciones, entregas, validación del límite de 2 préstamos activos y cálculo de vencimientos).
   * *Servicio de Reportes e Historial* (Consulta de movimientos por equipo y usuario).

2. **¿Qué datos administraría cada servicio?**
   * *Auth Service:* Tabla de usuarios, roles y credenciales hasheadas.
   * *Inventory Service:* Tabla de equipos, categorías y estados operativos actuales.
   * *Loan Service:* Tabla de solicitudes, préstamos activos/vencidos y detalles de entrega/devolución.
   * *Audit/History Service:* Tabla de logs inmutables con cada cambio de estado (alta, préstamo, entrega, devolución, daño).

3. **¿Cómo se comunicarían?**
   Mediante llamadas HTTP REST sincrónicas entre servicios (o eventos asíncronos con un broker como RabbitMQ), lo que implica serialización JSON, manejo de fallos de red y latencia innecesaria para una aplicación interna.

4. **¿Qué sucede si uno de ellos deja de funcionar?**
   Si el *Loan Service* o el *Inventory Service* se cae, el flujo crítico completo de la institución se detiene (nadie puede solicitar ni entregar equipos), rompiendo la disponibilidad del sistema debido a fallas de red o indisponibilidad de un nodo secundario.

5. **¿Necesitaríamos un API Gateway?**
   Sí, para enrutar las peticiones del cliente hacia los diferentes microservicios, manejar autenticación centralizada (validación de tokens JWT) y evitar problemas de CORS. Esto añadiría otra pieza de infraestructura que configurar y mantener.

6. **¿Vale la pena la complejidad para este proyecto?**
   **Definitivamente NO.** Para un proyecto con un alcance de **1 día de desarrollo**, implementar microservicios multiplica la complejidad por diez (configuración de redes Docker, descubrimiento de servicios, transacciones distribuidas y manejo de fallos de red), desviando el esfuerzo técnico de resolver el problema principal de los laboratorios.

---

## 2. Alternativa 1: Arquitectura Monolítica Modular (Recomendada)
* **Funcionamiento general:** La aplicación se estructura en módulos cohesivos dentro de un único proceso y base de código. Cada módulo encapsula sus propias rutas, controladores y servicios de negocio, interactuando directamente contra una base de datos relacional única.
* **Componentes principales:**
  * Interfaz Web (Vistas y componentes de cliente renderizados/servidos por el monolito).
  * Módulo de Autenticación (Rutas, Controlador, Servicio).
  * Módulo de Inventario (Rutas, Controlador, Servicio).
  * Módulo de Préstamos (Rutas, Controlador, Servicio).
  * Módulo de Historial (Rutas, Controlador, Servicio).
* **Comunicación entre componentes:** Llamadas directas a métodos en memoria.
* **Ventajas:** Simplicidad, despliegue inmediato, transacciones de base de datos atómicas y tiempo de desarrollo mínimo (ideal para 1 día).
* **Desventajas:** Acoplamiento fuerte en tiempo de compilación.
* **Complejidad de implementación:** Baja.
* **Posibilidades de crecimiento:** Alta modularidad interna que permite extraer servicios en el futuro si fuera necesario.
* **Necesidades de infraestructura:** Un único entorno de ejecución local y una base de datos relacional (ej. SQLite / PostgreSQL).

---

## 3. Diagrama de Arquitectura Actualizado (Monolito Modular)

```mermaid
graph TD
    subgraph Actores ["Actores"]
        A[ADMIN] -->|HTTP| Web
        B[ENCARGADO] -->|HTTP| Web
        C[DOCENTE] -->|HTTP| Web
        D[ALUMNO] -->|HTTP| Web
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

        SA --> DB[(Base de Datos Relacional)]
        SI --> DB
        SP --> DB
        SH --> DB
    end
```

---

## 4. Conclusión y Recomendación Final
La **Arquitectura Monolítica Modular** es la única opción viable y óptima para cumplir con el desarrollo de **LabControl** en el tiempo límite de 1 día, garantizando el aislamiento lógico de los módulos sin la sobrecarga operativa de una arquitectura distribuida.
