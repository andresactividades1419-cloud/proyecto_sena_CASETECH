import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { DashboardStats } from '../types';

export const Dashboard: React.FC = () => {
  const { apiCall } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await apiCall<DashboardStats>('/dashboard/stats');
        setStats(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al cargar las estadísticas.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div style={{ color: 'var(--color-text-secondary)' }}>Cargando métricas...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div>
      <div className="card-grid">
        <div className="card">
          <div className="card-title">Proveedores Activos</div>
          <div className="card-value" style={{ color: 'var(--accent-secondary)' }}>
            {stats?.total_proveedores ?? 0}
          </div>
        </div>
        
        <div className="card">
          <div className="card-title">Materiales en Catálogo</div>
          <div className="card-value" style={{ color: 'var(--accent-primary)' }}>
            {stats?.total_materiales ?? 0}
          </div>
        </div>

        <div className="card">
          <div className="card-title">Pedidos Registrados</div>
          <div className="card-value" style={{ color: 'var(--accent-success)' }}>
            {stats?.total_pedidos ?? 0}
          </div>
        </div>
      </div>

      <div style={{ marginTop: '40px' }}>
        <h2 style={{ marginBottom: '20px', fontSize: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>⚠️</span> Materiales con Bajo Stock (&lt; 10 unidades)
        </h2>
        
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Material</th>
                <th>Cantidad Disponible</th>
                <th>Proveedor Responsable</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {stats?.materiales_bajo_stock && stats.materiales_bajo_stock.length > 0 ? (
                stats.materiales_bajo_stock.map((mat) => (
                  <tr key={mat.id_material}>
                    <td style={{ fontWeight: '500', color: 'var(--color-text-primary)' }}>{mat.nombre}</td>
                    <td style={{ color: 'var(--accent-danger)', fontWeight: 'bold' }}>{mat.cantidad} unidades</td>
                    <td>{mat.proveedor}</td>
                    <td>
                      <span className="badge badge-danger">Reorden Requerido</span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '24px' }}>
                    No hay materiales con stock crítico. ¡Todo al día!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
