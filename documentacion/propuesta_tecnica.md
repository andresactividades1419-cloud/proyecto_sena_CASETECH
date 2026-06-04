# PROPUESTA TÉCNICA - CASETECH SCM

**Proyecto Formativo: Sistema de Gestión de la Cadena de Suministro (SCM)**  
**Trimestre IV - ADSO (Ficha 228118)**  
**SENA - Centro de Gestión de Mercados, Logística y TI**  

---

## 1. Resumen Ejecutivo
CaseTech SCM es una solución de software diseñada para automatizar y optimizar la cadena de suministro de empresas fabricantes de casetones (elementos para losas aligeradas). El sistema abarca el monitoreo del inventario de materiales en tiempo real, la automatización del proceso de compra mediante cotizaciones y la trazabilidad de los envíos de productos hacia los clientes finales, asegurando la eficiencia, reduciendo el trabajo manual y mitigando el riesgo de quiebre de stock.

---

## 2. Alcance del Proyecto

### Qué INCLUYE el Sistema:
*   **Gestión de Inventario (Materiales y Productos):** Registro, actualización y consulta del stock físico actual.
*   **Módulo de Proveedores (CRUD):** Registro de datos de proveedores habilitados para abastecimiento.
*   **Órdenes de Compra Automáticas:** Lógica que calcula la necesidad de materias primas y emite pedidos.
*   **Logística y Despacho:** Trazabilidad completa de las fases del envío (Preparación, Despachado, En Ruta, Entregado).
*   **Seguridad:** Control de acceso mediante Tokens JWT y segregación de funciones por roles (Administrador, Operador Logístico, Cliente).

### Qué NO INCLUYE el Sistema (Fase Actual):
*   Pasarela de pagos en línea con entidades financieras (solo se registra el estado del pago).
*   Integración por GPS en tiempo real para envíos (la trazabilidad se gestiona por cambios de estado manuales del operador).
*   Gestión de nómina de los operarios de la planta.

---

## 3. Justificación del Stack Tecnológico

El sistema se ha diseñado utilizando una arquitectura en capas desacopladas, lo que permite escalabilidad independiente y mantenimiento sencillo:

*   **Frontend: React + TypeScript (Vite):** Ofrece un renderizado ágil mediante una Single Page Application (SPA). TypeScript añade tipado estático estricto, reduciendo los errores en tiempo de ejecución a cero.
*   **Backend: FastAPI (Python):** Framework de alto rendimiento y asíncrono. Genera automáticamente la documentación interactiva OpenAPI (Swagger) y valida de forma estricta los datos con Pydantic.
*   **Base de Datos: PostgreSQL:** Motor relacional robusto con soporte nativo para transacciones concurrentes complejas, ideal para asegurar la integridad de inventario y pedidos mediante lógica programada (triggers y procedimientos).

---

## 4. Metodología de Desarrollo
Se ha seleccionado **Scrum** como marco ágil de trabajo, dividiendo el desarrollo del trimestre en Sprints de dos semanas, lo que permite revisiones constantes y entregas parciales funcionales del software.

---

## 5. Estimación de Costos del Proyecto

La estimación de costos se basa en el esfuerzo de desarrollo calculado en horas hombre por rol profesional:

| Rol Profesional | Horas Estimadas | Tarifa por Hora (COP) | Subtotal (COP) |
| :--- | :---: | :---: | :---: |
| **Diseñador UI/UX / Frontend** | 60 | $40,000 | $2,400,000 |
| **Desarrollador Backend (Python)** | 70 | $45,000 | $3,150,000 |
| **Administrador de BD (DBA)** | 30 | $50,000 | $1,500,000 |
| **Ingeniero de Calidad (QA)** | 20 | $35,000 | $700,000 |
| **Líder de Proyecto / Scrum Master** | 20 | $55,000 | $1,100,000 |
| **TOTAL ESTIMADO** | **200 horas** | | **$8,850,000** |

---

## 6. Cronograma de Sprints (Gantt)

El desarrollo del trimestre IV se distribuye en 4 Sprints principales de 2 semanas cada uno:

```
[Sprint 1: BD y Modelado]    =====> (Semanas 1-2)
[Sprint 2: Backend API]            =====> (Semanas 3-4)
[Sprint 3: Frontend SPA]                  =====> (Semanas 5-6)
[Sprint 4: Integración y QA]                     =====> (Semanas 7-8)
```

| ID | Sprint / Hito | Duración | Entregables Clave |
| :---: | :--- | :---: | :--- |
| **S1** | Modelado de BD y Lógica Programada | 2 sem | docker-compose, init.sql, triggers, procedures y functions. |
| **S2** | Desarrollo de API REST | 2 sem | Endpoints auth, proveedores, materiales, pedidos y documentación interactiva. |
| **S3** | Interfaz de Usuario SPA | 2 sem | Vistas de login, inventario, CRUD proveedores, pedidos y logística. |
| **S4** | Despliegue y Pruebas Unitarias | 2 sem | Pruebas unitarias de endpoints, pruebas de integración y manual de instalación. |

---

## 7. Análisis de Riesgos y Mitigación

A continuación se detallan los 5 principales riesgos identificados para el proyecto:

| # | Riesgo Identificado | Tipo | Probabilidad | Impacto | Estrategia de Mitigación |
| :-: | :--- | :---: | :---: | :---: | :--- |
| **1** | Retrasos en la integración Frontend-Backend | Técnico | Media | Alto | Definir de forma estricta los esquemas de API (contratos JSON) en Pydantic antes de programar la UI. |
| **2** | Pérdida de integridad de datos por concurrencia en inventario | Técnico | Baja | Crítico | Implementar restricciones CHECK de PostgreSQL y control transaccional estricto con disparadores (`triggers.sql`). |
| **3** | Incumplimiento de fechas de entrega de los Sprints | Gestión | Alta | Medio | Monitorear el tablero de seguimiento y aplicar Daily Standups de 15 minutos para detectar bloqueos a tiempo. |
| **4** | Vulnerabilidades de seguridad en el acceso a la API | Técnico | Media | Alto | Uso obligatorio de encriptación bcrypt para contraseñas y tokens firmados con algoritmo HS256 de expiración corta (30m). |
| **5** | Cambios drásticos en los requisitos de evaluación por el cliente | Gestión | Media | Alto | Acordar formalmente el alcance de la propuesta técnica cerrando el ciclo de análisis del SRS antes de construir. |
