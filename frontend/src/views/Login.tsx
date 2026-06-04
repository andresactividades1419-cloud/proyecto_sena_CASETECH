import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export const Login: React.FC = () => {
  const { login, error: apiError } = useAuth();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [validationErrors, setValidationErrors] = useState<{ correo?: string; contrasena?: string }>({});
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const validate = () => {
    const errors: { correo?: string; contrasena?: string } = {};
    if (!correo) {
      errors.correo = 'El correo electrónico es requerido.';
    } else if (!/\S+@\S+\.\S+/.test(correo)) {
      errors.correo = 'El formato del correo es inválido.';
    }
    
    if (!contrasena) {
      errors.contrasena = 'La contraseña es requerida.';
    } else if (contrasena.length < 6) {
      errors.contrasena = 'La contraseña debe tener al menos 6 caracteres.';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    
    setLoading(true);
    try {
      await login(correo, contrasena);
      setSuccessMsg('¡Inicio de sesión exitoso! Redirigiendo...');
    } catch (err) {
      // El error ya se guarda en el Contexto de Autenticación
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">📦</div>
          <h2>Ingresar a CaseTech SCM</h2>
          <p>Gestión de la Cadena de Suministro</p>
        </div>

        {apiError && (
          <div className="alert alert-danger">
            <span>⚠️</span>
            <span>{apiError}</span>
          </div>
        )}

        {successMsg && (
          <div className="alert alert-success">
            <span>✅</span>
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="correo">Correo Electrónico</label>
            <input
              type="email"
              id="correo"
              placeholder="correo@ejemplo.com"
              value={correo}
              onChange={(e) => {
                setCorreo(e.target.value);
                if (validationErrors.correo) setValidationErrors(prev => ({ ...prev, correo: undefined }));
              }}
              style={{ borderColor: validationErrors.correo ? 'var(--accent-danger)' : undefined }}
            />
            {validationErrors.correo && <span className="error-text">{validationErrors.correo}</span>}
          </div>

          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label htmlFor="contrasena">Contraseña</label>
            <input
              type="password"
              id="contrasena"
              placeholder="••••••••"
              value={contrasena}
              onChange={(e) => {
                setContrasena(e.target.value);
                if (validationErrors.contrasena) setValidationErrors(prev => ({ ...prev, contrasena: undefined }));
              }}
              style={{ borderColor: validationErrors.contrasena ? 'var(--accent-danger)' : undefined }}
            />
            {validationErrors.contrasena && <span className="error-text">{validationErrors.contrasena}</span>}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? 'Ingresando...' : 'Iniciar Sesión'}
          </button>
        </form>
      </div>
    </div>
  );
};
export default Login;
