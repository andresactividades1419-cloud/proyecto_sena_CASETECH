-- =========================================================================
-- FUNCIONES SQL - CASETECH SCM
-- Base de Datos: PostgreSQL
-- =========================================================================

/**
 * Propósito:
 *   Calcula el valor total acumulado de un pedido basándose en sus detalles.
 *
 * Parámetros:
 *   - p_id_pedido (INT): ID del pedido a calcular.
 *
 * Retorna:
 *   - DECIMAL(10,2): Suma de (precio * cantidad) de todos los detalles del pedido.
 *                    Retorna 0.00 si el pedido no existe o no tiene detalles.
 *
 * Casos Límite:
 *   - Si el ID del pedido es nulo, retorna 0.00.
 *   - Si no hay registros asociados en la tabla 'detalle_pedido', retorna 0.00.
 */
CREATE OR REPLACE FUNCTION calcular_total_pedido(p_id_pedido INT)
RETURNS DECIMAL(10,2) AS $$
DECLARE
    v_total DECIMAL(10,2);
BEGIN
    -- Validar parámetro nulo
    IF p_id_pedido IS NULL THEN
        RETURN 0.00;
    END IF;

    -- Calcular sumatoria
    SELECT COALESCE(SUM(precio * cantidad), 0.00)
    INTO v_total
    FROM detalle_pedido
    WHERE id_pedido = p_id_pedido;

    RETURN v_total;
END;
$$ LANGUAGE plpgsql;
