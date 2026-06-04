import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Envio } from '../types';

export const Envios: React.FC = () => {
  const { apiCall } = useAuth();
  const [envios, setEnvios] = useState<Envio[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchEnvios = async () => {
    try {
      const data = await apiCall<Envio[]>('/envios/');
      setEnvios(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar los envíos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnvios();
  }, []);

  const handleStatusChange = async (idEnvio: number, nuevoEstado: string) => {
    setUpdatingId(idEnvio);
    setError(null);
    setSuccessMsg('');
    try {
      const updated = await apiCall<Envio>(`/envios/${idEnvio}`, {
        method: 'PUT',
        body: JSON.stringify({ estado: nuevoEstado })
      });
      setEnvios(prev => prev.map(e => e.id_envio === idEnvio ? updated : e));
      setSuccessMsg(`Envío #${idEnvio} actualizado a: ${nuevoEstado}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar el estado del envío.');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <div style={{ color: 'var(--color-text-secondary)' }}>Cargando datos de logística...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '24px', fontSize: '20px' }}>Logística de Envíos y Trazabilidad</h2>

      {error && <div className="alert alert-danger">⚠️ {error}</div>}
      {successMsg && <div className="alert alert-success">✅ {successMsg}</div>}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID Envío</th>
              <th>Pedido Asoc.</th>
              <th>Cliente</th>
              <th>Fecha Pedido</th>
              <th>Estado Actual</th>
              <th style={{ textAlign: 'right' }}>Cambiar Estado</th>
            </tr>
          </thead>
          <tbody>
            {envios.length > 0 ? (
              envios.map((env) => {
                const isDelivered = env.estado.toLowerCase() === 'entregado';
                let badgeClass = 'badge-warning';
                if (env.estado === 'Despachado') badgeClass = 'badge-info';
                if (isDelivered) badgeClass = 'badge-success';

                return (
                  <tr key={env.id_envio}>
                    <td style={{ fontWeight: 'bold', color: 'var(--color-text-primary)' }}>📦 #{env.id_envio}</td>
                    <td>Pedido #{env.id_pedido}</td>
                    <td>Usuario #{env.pedido?.id_usuario}</td>
                    <td>{env.pedido ? new Date(env.pedido.fecha).toLocaleDateString() : '-'}</td>
                    <td>
                      <span className={`badge ${badgeClass}`}>{env.estado}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <select
                        value={env.estado}
                        onChange={(e) => handleStatusChange(env.id_envio, e.target.value)}
                        disabled={updatingId === env.id_envio}
                        style={{
                          width: 'auto',
                          padding: '6px 12px',
                          background: 'rgba(10, 15, 25, 0.8)',
                          fontSize: '13px'
                        }}
                      >
                        <option value="Preparación">Preparación</option>
                        <option value="Despachado">Despachado</option>
                        <option value="En Ruta">En Ruta</option>
                        <option value="Entregado">Entregado</option>
                      </select>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '24px' }}>
                  No hay envíos registrados para despacho.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
export default Envios;
