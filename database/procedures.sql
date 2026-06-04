-- =========================================================================
-- PROCEDIMIENTOS ALMACENADOS - CASETECH SCM
-- Base de Datos: PostgreSQL
-- =========================================================================

/**
 * Propósito:
 *   Registra un pago para una factura específica y, si el total pagado cubre
 *   el valor de la factura, actualiza el estado del pedido asociado a 'Pagado'.
 *
 * Parámetros:
 *   - p_id_factura (INT): ID de la factura a pagar.
 *   - p_id_tipo_pago (INT): ID del tipo de pago (Efectivo, PSE, etc.).
 *   - p_monto (DECIMAL): Valor de la transacción de pago.
 *
 * Casos Límite:
 *   - Si la factura no existe, lanza una excepción de error.
 *   - Si el monto es menor o igual a cero, lanza una excepción.
 *   - Si el monto del pago supera el saldo pendiente de la factura, lanza una excepción.
 *
 * Transaccionalidad:
 *   - Se ejecuta bajo la seguridad de transacciones de base de datos.
 *   - En caso de cualquier error imprevisto o validación fallida, el proceso
 *     se revierte por completo (ROLLBACK automático al lanzar RAISE EXCEPTION).
 */
CREATE OR REPLACE PROCEDURE registrar_pago_factura(
    p_id_factura INT,
    p_id_tipo_pago INT,
    p_monto DECIMAL(10,2)
) AS $$
DECLARE
    v_total_factura DECIMAL(10,2);
    v_total_pagado DECIMAL(10,2);
    v_id_pedido INT;
    v_saldo_pendiente DECIMAL(10,2);
BEGIN
    -- 1. Validar que el monto sea positivo
    IF p_monto <= 0 THEN
        RAISE EXCEPTION 'El monto del pago debe ser mayor que cero.';
    END IF;

    -- 2. Validar existencia de la factura y obtener total y pedido asociado
    SELECT total, id_pedido INTO v_total_factura, v_id_pedido
    FROM factura
    WHERE id_factura = p_id_factura;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'La factura con ID % no existe.', p_id_factura;
    END IF;

    -- 3. Calcular el total acumulado de pagos anteriores para esta factura
    SELECT COALESCE(SUM(monto), 0.00) INTO v_total_pagado
    FROM pagos
    WHERE id_factura = p_id_factura;

    v_saldo_pendiente := v_total_factura - v_total_pagado;

    -- 4. Validar que el pago no supere el saldo pendiente
    IF p_monto > v_saldo_pendiente THEN
        RAISE EXCEPTION 'El pago de % supera el saldo pendiente de % para la factura %', 
            p_monto, v_saldo_pendiente, p_id_factura;
    END IF;

    -- 5. Insertar el registro de pago
    INSERT INTO pagos (fecha, monto, id_tipo_pago, id_factura)
    VALUES (CURRENT_TIMESTAMP, p_monto, p_id_tipo_pago, p_id_factura);

    -- 6. Verificar si el saldo pendiente se ha cubierto
    IF (v_total_pagado + p_monto) >= v_total_factura THEN
        -- Si hay un pedido asociado, actualizar su estado a 'Pagado'
        IF v_id_pedido IS NOT NULL THEN
            UPDATE pedidos
            SET estado = 'Pagado'
            WHERE id_pedido = v_id_pedido;
        END IF;
    END IF;

    -- Los procedimientos en PL/pgSQL aplicados mediante API manejan la transacción
    -- de forma automática (COMMIT al finalizar con éxito, ROLLBACK al lanzar excepción).
END;
$$ LANGUAGE plpgsql;
