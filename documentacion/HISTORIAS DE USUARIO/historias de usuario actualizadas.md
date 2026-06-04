 # Módulo de Priorización de Historias de Usuario – Sistema SCM

## 1. Introducción

La priorización de historias de usuario permite organizar el desarrollo del sistema SCM según el valor de negocio, esfuerzo técnico, impacto operativo y necesidades del cliente.

El objetivo principal es desarrollar primero las funcionalidades más importantes para garantizar una operación mínima funcional y entregar valor temprano.

---

# 2. Técnica de Priorización MoSCoW

La técnica MoSCoW clasifica las funcionalidades en:

- MUST HAVE → Debe tener
- SHOULD HAVE → Debería tener
- COULD HAVE → Podría tener
- WON’T HAVE → No se hará por ahora

---

# 3. Clasificación de Historias de Usuario

## 3.1 MUST HAVE (Debe Tener)

Funcionalidades críticas sin las cuales el sistema no puede operar correctamente.

| ID | Historia de Usuario | Justificación |
|----|---------------------|---------------|
| HU-001 | Registro rápido y seguro de usuario | Control de acceso y seguridad |
| HU-002 | Generación de cotizaciones | Función principal del negocio |
| HU-004 | Registro y trazabilidad de movimientos | Control de inventario y auditoría |
| HU-006 | Cotización en línea rápida | Conversión y atención inmediata |
| HU-015 | Notificación automática de despacho | Seguimiento logístico |
| HU-016 | Consulta de estado de pedido | Información clave para clientes |
| HU-018 | Visualización de catálogo público | Entrada comercial principal |
| HU-019 | Acceso a preguntas frecuentes | Soporte básico |
| HU-020 | Recepción de órdenes de compra | Relación proveedor-cliente |

---

## 3.2 SHOULD HAVE (Debería Tener)

Funcionalidades importantes, pero no críticas para la operación inicial.

| ID | Historia de Usuario | Justificación |
|----|---------------------|---------------|
| HU-003 | Generación automática de órdenes de compra | Automatización operativa |
| HU-005 | Consulta de productos y servicios | Mejora experiencia comercial |
| HU-008 | Envío de cotización por correo | Facilita trazabilidad |
| HU-010 | Búsqueda de servicios | Optimiza navegación |
| HU-012 | Notificación proveedor con bajo desempeño | Control de calidad |
| HU-014 | Validación de órdenes generadas | Supervisión administrativa |
| HU-017 | Descarga de facturas y comprobantes | Gestión contable |

---

## 3.3 COULD HAVE (Podría Tener)

Mejoras complementarias que pueden desarrollarse posteriormente.

| ID | Historia de Usuario | Justificación |
|----|---------------------|---------------|
| HU-007 | Filtrado de cotizaciones | Mejora experiencia de usuario |
| HU-009 | Comparación de cotizaciones | Funcionalidad complementaria |
| HU-013 | Cotización rechazada por condiciones | Optimización avanzada |

---

## 3.4 WON’T HAVE (No se hará ahora)

Actualmente no existen historias descartadas completamente, pero funcionalidades futuras como:

- Inteligencia artificial predictiva
- Analítica avanzada
- Automatización inteligente

podrían entrar en esta categoría en fases iniciales.

---

# 4. Matriz Valor vs Esfuerzo

## 4.1 Alto Valor + Bajo/Medio Esfuerzo → HACER PRIMERO

| Historia | Valor | Esfuerzo | Decisión |
|-----------|--------|-----------|-----------|
| HU-001 Registro de usuario | Alto | Medio | Prioridad |
| HU-002 Cotizaciones automáticas | Alto | Medio | Prioridad |
| HU-015 Notificación despacho | Alto | Bajo | Prioridad |
| HU-016 Consulta pedido | Alto | Medio | Prioridad |
| HU-018 Catálogo público | Alto | Bajo | Prioridad |
| HU-020 Recepción de OC | Alto | Medio | Prioridad |

---

## 4.2 Alto Valor + Alto Esfuerzo → PLANIFICAR

| Historia | Valor | Esfuerzo | Decisión |
|-----------|--------|-----------|-----------|
| HU-004 Trazabilidad de movimientos | Alto | Alto | Planificar |
| HU-003 Órdenes automáticas | Alto | Alto | Planificar |
| HU-011 Aprobación de cotizaciones | Alto | Alto | Planificar |
| HU-014 Validación de órdenes | Alto | Alto | Planificar |

---

## 4.3 Bajo/Medio Valor + Bajo Esfuerzo → OPCIONAL

| Historia | Valor | Esfuerzo | Decisión |
|-----------|--------|-----------|-----------|
| HU-007 Filtrado de cotizaciones | Medio | Bajo | Opcional |
| HU-008 Envío por correo | Medio | Bajo | Opcional |
| HU-010 Búsqueda de servicios | Medio | Bajo | Opcional |
| HU-019 FAQ | Medio | Bajo | Opcional |

---

## 4.4 Bajo Valor + Alto Esfuerzo → EVITAR TEMPORALMENTE

| Historia | Valor | Esfuerzo | Decisión |
|-----------|--------|-----------|-----------|
| HU-009 Comparación de cotizaciones | Bajo | Medio/Alto | Después |
| HU-013 Rechazo automático avanzado | Bajo | Alto | Después |
| HU-012 Alertas avanzadas | Medio | Alto | Después |

---

# 5. Priorización por Riesgo

Las funcionalidades más riesgosas deben desarrollarse primero para detectar problemas tempranamente.

| Historia | Riesgo | Motivo |
|-----------|---------|---------|
| HU-001 Registro seguro | Alto | Seguridad y autenticación |
| HU-002 Cotizaciones automáticas | Alto | Reglas de negocio |
| HU-004 Trazabilidad | Alto | Integridad de datos |
| HU-011 Aprobaciones | Alto | Riesgo financiero |
| HU-020 Recepción de OC | Alto | Integración operativa |

---

# 6. Propuesta de Sprint 1

## Funcionalidades Prioritarias

| Historia | Motivo |
|-----------|---------|
| HU-001 Registro de usuarios | Base del sistema |
| HU-018 Catálogo público | Captación de clientes |
| HU-002 Cotizaciones automáticas | Núcleo del negocio |
| HU-006 Cotización rápida | Atención inmediata |
| HU-015 Notificación despacho | Comunicación logística |
| HU-016 Estado del pedido | Seguimiento cliente |
| HU-020 Recepción de órdenes | Operación proveedores |

---

# 7. Conclusiones

La priorización realizada permite:

- entregar valor rápidamente,
- reducir riesgos técnicos,
- mejorar la organización del backlog,
- optimizar el desarrollo por sprints,
- evitar trabajo innecesario.

Las funcionalidades clasificadas como MUST HAVE garantizan la operación básica del sistema SCM y representan el núcleo funcional del proyecto.