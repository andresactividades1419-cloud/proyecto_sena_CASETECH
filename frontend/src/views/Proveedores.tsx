import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Proveedor } from '../types';

export const Proveedores: React.FC = () => {
  const { apiCall } = useAuth();
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Estado para el formulario (Agregar / Editar)
  const [editingId, setEditingId] = useState<number | null>(null);
  const [nombre, setNombre] = useState('');
  const [contacto, setContacto] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [validationErrors, setValidationErrors] = useState<{ nombre?: string; correo?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchProveedores = async () => {
    try {
      const data = await apiCall<Proveedor[]>('/proveedores/');
      setProveedores(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al obtener proveedores.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProveedores();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setNombre('');
    setContacto('');
    setCorreo('');
    setTelefono('');
    setValidationErrors({});
  };

  const validate = () => {
    const errors: { nombre?: string; correo?: string } = {};
    if (!nombre.trim()) {
      errors.nombre = 'El nombre del proveedor es obligatorio.';
    }
    if (correo && !/\S+@\S+\.\S+/.test(correo)) {
      errors.correo = 'El correo electrónico tiene un formato inválido.';
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSuccessMsg('');
    setError(null);

    const payload = {
      nombre: nombre.trim(),
      contacto: contacto.trim() || undefined,
      correo: correo.trim() || undefined,
      telefono: telefono.trim() || undefined
    };

    try {
      if (editingId) {
        // Actualizar
        const updated = await apiCall<Proveedor>(`/proveedores/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        setProveedores(prev => prev.map(p => p.id_proveedor === editingId ? updated : p));
        setSuccessMsg('Proveedor actualizado correctamente.');
      } else {
        // Crear
        const created = await apiCall<Proveedor>('/proveedores/', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        setProveedores(prev => [...prev, created]);
        setSuccessMsg('Proveedor registrado exitosamente.');
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al procesar el proveedor.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (prov: Proveedor) => {
    setEditingId(prov.id_proveedor);
    setNombre(prov.nombre);
    setContacto(prov.contacto || '');
    setCorreo(prov.correo || '');
    setTelefono(prov.telefono || '');
    setValidationErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Está seguro de que desea eliminar este proveedor?')) return;

    setError(null);
    setSuccessMsg('');
    try {
      await apiCall(`/proveedores/${id}`, { method: 'DELETE' });
      setProveedores(prev => prev.filter(p => p.id_proveedor !== id));
      setSuccessMsg('Proveedor eliminado correctamente.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al eliminar el proveedor.');
    }
  };

  if (loading) return <div style={{ color: 'var(--color-text-secondary)' }}>Cargando proveedores...</div>;

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '32px' }}>
        
        {/* Formulario */}
        <div className="form-container" style={{ margin: '0 0 32px 0', maxWidth: '100%' }}>
          <h2 className="form-title">{editingId ? '✍️ Editar Proveedor' : '➕ Registrar Proveedor'}</h2>
          
          {error && <div className="alert alert-danger">⚠️ {error}</div>}
          {successMsg && <div className="alert alert-success">✅ {successMsg}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px 24px' }}>
            <div className="form-group">
              <label>Nombre del Proveedor *</label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                style={{ borderColor: validationErrors.nombre ? 'var(--accent-danger)' : undefined }}
              />
              {validationErrors.nombre && <span className="error-text">{validationErrors.nombre}</span>}
            </div>

            <div className="form-group">
              <label>Persona de Contacto</label>
              <input
                type="text"
                value={contacto}
                onChange={(e) => setContacto(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Correo Electrónico</label>
              <input
                type="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                style={{ borderColor: validationErrors.correo ? 'var(--accent-danger)' : undefined }}
              />
              {validationErrors.correo && <span className="error-text">{validationErrors.correo}</span>}
            </div>

            <div className="form-group">
              <label>Teléfono</label>
              <input
                type="text"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
              />
            </div>

            <div className="btn-group" style={{ gridColumn: '1 / -1', margin: 0, justifyContent: 'flex-end' }}>
              {editingId && (
                <button type="button" className="btn btn-secondary" onClick={resetForm}>
                  Cancelar
                </button>
              )}
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Guardando...' : editingId ? 'Actualizar' : 'Guardar'}
              </button>
            </div>
          </form>
        </div>

        {/* Listado */}
        <div>
          <h2 style={{ marginBottom: '20px', fontSize: '20px' }}>Listado de Proveedores</h2>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Proveedor</th>
                  <th>Contacto</th>
                  <th>Correo</th>
                  <th>Teléfono</th>
                  <th style={{ textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {proveedores.length > 0 ? (
                  proveedores.map((prov) => (
                    <tr key={prov.id_proveedor}>
                      <td style={{ fontWeight: '500', color: 'var(--color-text-primary)' }}>{prov.nombre}</td>
                      <td>{prov.contacto || '-'}</td>
                      <td>{prov.correo || '-'}</td>
                      <td>{prov.telefono || '-'}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '12px', marginRight: '8px' }}
                          onClick={() => handleEdit(prov)}
                        >
                          Editar
                        </button>
                        <button
                          className="btn btn-danger"
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                          onClick={() => handleDelete(prov.id_proveedor)}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '24px' }}>
                      No hay proveedores registrados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};
export default Proveedores;
