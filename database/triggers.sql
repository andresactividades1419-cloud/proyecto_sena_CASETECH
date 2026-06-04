-- =========================================================================
-- DISPARADORES (TRIGGERS) - CASETECH SCM
-- Base de Datos: PostgreSQL
-- =========================================================================

-- -------------------------------------------------------------------------
-- 1. TRIGGER PARA ENTRADAS DE MATERIALES
-- -------------------------------------------------------------------------
/**
 * Propósito:
 *   Suma automáticamente la cantidad de material ingresada en 'entradas' 
 *   al stock actual de la tabla 'materiales'.
 *
 * Parámetros del disparador:
 *   - AFTER INSERT en la tabla 'entradas'
 *
 * Casos Límite:
 *   - Si el material no existe en la tabla 'materiales', no realiza cambios.
 */
CREATE OR REPLACE FUNCTION fn_actualizar_material_por_entrada()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE materiales
    SET cantidad = cantidad + NEW.cantidad
    WHERE id_material = NEW.id_material;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Eliminar disparador si ya existe
DROP TRIGGER IF EXISTS trg_entrada_material ON entradas;

-- Vincular disparador
CREATE TRIGGER trg_entrada_material
AFTER INSERT ON entradas
FOR EACH ROW
EXECUTE FUNCTION fn_actualizar_material_por_entrada();


-- -------------------------------------------------------------------------
-- 2. TRIGGER PARA SALIDAS DE PRODUCTO
-- -------------------------------------------------------------------------
/**
 * Propósito:
 *   Valida que haya suficiente stock en la tabla 'inventario' antes de
 *   registrar una nueva salida. Si hay suficiente stock, lo resta de forma automática.
 *
 * Parámetros del disparador:
 *   - BEFORE INSERT en la tabla 'salidas'
 *
 * Casos Límite:
 *   - Si el producto no tiene registro inicial en 'inventario', aborta el insert.
 *   - Si la cantidad a retirar supera la cantidad en inventario, aborta con excepción.
 */
CREATE OR REPLACE FUNCTION fn_actualizar_inventario_por_salida()
RETURNS TRIGGER AS $$
DECLARE
    v_stock_actual INT;
BEGIN
    -- Obtener la cantidad disponible en el inventario para el producto
    SELECT cantidad INTO v_stock_actual
    FROM inventario
    WHERE id_producto = NEW.id_producto;

    -- Validar si existe registro de inventario
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Error: El producto con ID % no tiene un registro de inventario inicializado.', NEW.id_producto;
    END IF;

    -- Validar disponibilidad de stock
    IF v_stock_actual < NEW.cantidad THEN
        RAISE EXCEPTION 'Error: Stock insuficiente para el producto con ID %. Stock actual: %, Solicitado: %', 
            NEW.id_producto, v_stock_actual, NEW.cantidad;
    END IF;

    -- Descontar stock
    UPDATE inventario
    SET cantidad = cantidad - NEW.cantidad,
        fecha_actualizacion = CURRENT_TIMESTAMP
    WHERE id_producto = NEW.id_producto;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Eliminar disparador si ya existe
DROP TRIGGER IF EXISTS trg_salida_producto ON salidas;

-- Vincular disparador (se ejecuta BEFORE para bloquear si no hay suficiente stock)
CREATE TRIGGER trg_salida_producto
BEFORE INSERT ON salidas
FOR EACH ROW
EXECUTE FUNCTION fn_actualizar_inventario_por_salida();
