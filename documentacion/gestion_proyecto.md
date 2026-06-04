# DOCUMENTO DE GESTIÓN DE PROYECTO - CASETECH SCM

**Proyecto Formativo: Sistema de Gestión de la Cadena de Suministro**  
**Trimestre IV - ADSO**

---

## 1. Documentación de Sprints Ejecutados

### Sprint 1: Cimiento de Datos y Lógica de Base de Datos
*   **Duración:** 2 semanas.
*   **Objetivo del Sprint:** Modelar y estructurar la base de datos PostgreSQL, implementando la lógica programada (funciones, triggers, procedimientos) para garantizar consistencia del stock sin depender de lógica externa.
*   **Historias de Usuario Comprometidas:**
    *   *HU-08: Modelar Relaciones de Inventario.*
    *   *HU-09: Asegurar Transaccionalidad de Pagos.*
    *   *HU-10: Sincronizar Stock Automatizado.*
*   **Resultado de la Demo:** Se desplegó satisfactoriamente la base de datos en Docker y se ejecutaron pruebas de estrés en las que la inserción de 100 salidas simultáneas fue validada e impidió la venta de stock inexistente mediante excepciones del trigger.
*   **Retrospectiva y Mejora:**
    *   *¿Qué salió bien?:* El uso de Docker facilitó la uniformidad del entorno para todos los desarrolladores.
    *   *¿Qué falló?:* Las diferencias de zona horaria en PostgreSQL causaron algunos desajustes en las marcas de fecha.
    *   *Acción de Mejora:* Estandarizar todas las marcas temporales en formato UTC (`TIMESTAMP WITH TIME ZONE`).

### Sprint 2: Core del Backend y API REST
*   **Duración:** 2 semanas.
*   **Objetivo del Sprint:** Construir la API REST en FastAPI que conecte la base de datos, implementando autenticación JWT y las operaciones CRUD protegidas de proveedores y materiales.
*   **Historias de Usuario Comprometidas:**
    *   *HU-01: Autenticación de Usuarios.*
    *   *HU-02: CRUD de Proveedores.*
    *   *HU-03: Consulta del Catálogo de Materiales.*
*   **Resultado de la Demo:** Endpoints del API REST documentados al 100% en Swagger `/docs`. Cobertura de pruebas unitarias superior al 85% usando `pytest` con base de datos en memoria para aislamiento completo.
*   **Retrospectiva y Mejora:**
    *   *¿Qué salió bien?:* La documentación automática de FastAPI redujo a cero las dudas de la interfaz del API.
    *   *¿Qué falló?:* Dificultades iniciales para configurar CORS en pruebas locales desde puertos distintos.
    *   *Acción de Mejora:* Configurar el middleware de CORS para aceptar comodines `*` en desarrollo de forma parametrizada.

---

## 2. Estado del Backlog Total del Proyecto

El backlog se encuentra estructurado y priorizado para la entrega de T4 y planificación de T5:

| ID | Historia de Usuario | Estado | Trimestre | Prioridad |
| :-: | :--- | :---: | :---: | :---: |
| **HU-01** | Autenticación y Autorización con JWT | **Completada** | T4 | Alta |
| **HU-02** | CRUD de Proveedores | **Completada** | T4 | Alta |
| **HU-03** | Registro y Edición de Materiales | **Completada** | T4 | Alta |
| **HU-04** | Registro de Pedidos y Órdenes | **Completada** | T4 | Alta |
| **HU-05** | Actualización de Estado de Envíos | **Completada** | T4 | Media |
| **HU-06** | Generación de Alertas de Stock Crítico | **Completada** | T4 | Media |
| **HU-07** | Integración de Pasarela de Pagos (Simulada) | **Pendiente** | T5 | Baja |
| **HU-11** | Reportes de Desempeño de Proveedores | **Pendiente** | T5 | Media |

---

## 3. Registro de Impedimentos y Mitigación

A continuación se detallan los incidentes críticos detectados durante el trimestre y sus soluciones:

*   **Impedimento 1: Conflicto de versiones en dependencias locales de Python.**
    *   *Descripción:* Diferencias entre entornos locales (algunos usaban Python 3.8 y otros 3.11) rompieron la librería `pydantic`.
    *   *Resolución:* Se fijaron las versiones en un archivo `requirements.txt` y se forzó el uso de entornos virtuales (`venv`) aislados en el README.
*   **Impedimento 2: Bloqueo por falta de base de datos activa para desarrollo frontend.**
    *   *Descripción:* El equipo de frontend no podía probar la UI porque la base de datos de staging estaba caída.
    *   *Resolución:* Se implementó Mocking de la API en el frontend para desarrollo local temporal y se creó un Docker-compose ligero con semilla de datos auto-ejecutable para correr localmente.
