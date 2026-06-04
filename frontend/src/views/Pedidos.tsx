import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Pedido, Producto } from '../types';

export const Pedidos: React.FC = () => {
  const { apiCall } = useAuth();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estado para crear un nuevo pedido
  const [showCreate, setShowCreate] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<number | ''>('');
  const [cantidad, setCantidad] = useState<number>(1);
  const [detallesTemporal, setDetallesTemporal] = useState<{ producto: Producto; cantidad: number; precio: number }[]>([]);
  
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const loadData = async () => {
    try {
      const [listPedidos, listProductos] = await Promise.all([
        apiCall<Pedido[]>('/pedidos/'),
        apiCall<Producto[]>('/dashboard/productos')
      ]);
      setPedidos(listPedidos);
      setProductos(listProductos);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar datos de pedidos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAgregarDetalle = () => {
    if (selectedProductId === '') return;
    const prod = productos.find(p => p.id_producto === selectedProductId);
    if (!prod) return;

    // Verificar si ya existe en el temporal
    const existe = detallesTemporal.find(d => d.producto.id_producto === prod.id_producto);
    if (existe) {
      setDetallesTemporal(prev => prev.map(d => 
        d.producto.id_producto === prod.id_producto 
          ? { ...d, cantidad: d.cantidad + cantidad }
          : d
      ));
    } else {
      setDetallesTemporal(prev => [...prev, {
        producto: prod,
        cantidad: cantidad,
        precio: prod.precio
      }]);
    }
    
    // Resetear selección
    setSelectedProductId('');
    setCantidad(1);
  };

  const handleEliminarDetalle = (index: number) => {
    setDetallesTemporal(prev => prev.filter((_, i) => i !== index));
  };

  const handleGuardarPedido = async () => {
    if (detallesTemporal.length === 0) return;
    
    setSubmitting(true);
    setError(null);
    setSuccessMsg('');

    const payload = {
      detalles: detallesTemporal.map(d => ({
        id_producto: d.producto.id_producto,
        cantidad: d.cantidad,
        precio: d.precio
      }))
    };

    try {
      const created = await apiCall<Pedido>('/pedidos/', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      setPedidos(prev => [...prev, created]);
      setSuccessMsg(`Pedido #${created.id_pedido} generado y enviado a envíos correctamente.`);
      setDetallesTemporal([]);
      setShowCreate(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar el pedido.');
    } finally {
      setSubmitting(false);
    }
  };

  const calcularTotalTemporal = () => {
    return detallesTemporal.reduce((acc, d) => acc + (d.precio * d.cantidad), 0);
  };

  if (loading) return <div style={{ color: 'var(--color-text-secondary)' }}>Cargando pedidos...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '20px' }}>Órdenes de Compra y Pedidos</h2>
        <button className="btn btn-primary" onClick={() => { setShowCreate(!showCreate); setSuccessMsg(''); setError(null); }}>
          {showCreate ? 'Ver Pedidos' : '➕ Crear Pedido'}
        </button>
      </div>

      {error && <div className="alert alert-danger">⚠️ {error}</div>}
      {successMsg && <div className="alert alert-success">✅ {successMsg}</div>}

      {showCreate ? (
        <div className="form-container" style={{ maxWidth: '100%', marginBottom: '32px' }}>
          <h3 className="form-title" style={{ fontSize: '18px' }}>Nueva Orden de Compra / Pedido</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            <div className="form-group">
              <label>Seleccionar Producto *</label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(Number(e.target.value))}
              >
                <option value="">-- Seleccionar --</option>
                {productos.map(p => (
                  <option key={p.id_producto} value={p.id_producto}>
                    {p.nombre} - ${p.precio}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Cantidad *</label>
              <input
                type="number"
                min="1"
                value={cantidad}
                onChange={(e) => setCantidad(Math.max(1, Number(e.target.value)))}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={handleAgregarDetalle} disabled={!selectedProductId}>
                Agregar Detalle
              </button>
            </div>
          </div>

          {/* Tabla temporal de detalles */}
          {detallesTemporal.length > 0 && (
            <div>
              <h4 style={{ marginBottom: '12px', fontSize: '14px', color: 'var(--color-text-primary)' }}>Detalles de la Orden</h4>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Precio Unitario</th>
                      <th>Cantidad</th>
                      <th>Subtotal</th>
                      <th style={{ textAlign: 'right' }}>Eliminar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detallesTemporal.map((d, index) => (
                      <tr key={index}>
                        <td>{d.producto.nombre}</td>
                        <td>${d.precio}</td>
                        <td>{d.cantidad}</td>
                        <td style={{ color: 'var(--accent-success)', fontWeight: 'bold' }}>
                          ${(d.precio * d.cantidad).toFixed(2)}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button className="btn btn-danger" style={{ padding: '4px 8px', fontSize: '12px' }} onClick={() => handleEliminarDetalle(index)}>
                            Quitar
                          </button>
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td colSpan={3} style={{ textAlign: 'right', fontWeight: 'bold', color: 'var(--color-text-primary)' }}>Total:</td>
                      <td style={{ color: 'var(--accent-secondary)', fontWeight: 'bold', fontSize: '16px' }}>
                        ${calcularTotalTemporal().toFixed(2)}
                      </td>
                      <td></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="btn-group" style={{ justifyContent: 'flex-end' }}>
                <button className="btn btn-primary" onClick={handleGuardarPedido} disabled={submitting}>
                  {submitting ? 'Registrando Pedido...' : 'Confirmar y Generar Pedido'}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID Pedido</th>
                <th>Fecha Creación</th>
                <th>Cliente</th>
                <th>Estado</th>
                <th style={{ textAlign: 'right' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {pedidos.length > 0 ? (
                pedidos.map((ped) => {
                  const total = ped.detalles.reduce((acc, d) => acc + (d.precio * d.cantidad), 0);
                  const isPaid = ped.estado.toLowerCase() === 'pagado';
                  const isDelivered = ped.estado.toLowerCase() === 'entregado';
                  
                  let badgeClass = 'badge-warning';
                  if (isPaid) badgeClass = 'badge-success';
                  if (isDelivered) badgeClass = 'badge-info';

                  return (
                    <tr key={ped.id_pedido}>
                      <td style={{ fontWeight: 'bold', color: 'var(--color-text-primary)' }}>#{ped.id_pedido}</td>
                      <td>{new Date(ped.fecha).toLocaleString()}</td>
                      <td>Usuario #{ped.id_usuario}</td>
                      <td>
                        <span className={`badge ${badgeClass}`}>{ped.estado}</span>
                      </td>
                      <td style={{ textAlign: 'right', color: 'var(--accent-success)', fontWeight: 'bold' }}>
                        ${total.toFixed(2)}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '24px' }}>
                    No se han registrado pedidos en el sistema.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
export default Pedidos;
