import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (correo: string, contrasena: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
  error: string | null;
  apiCall: <T>(endpoint: string, options?: RequestInit) => Promise<T>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE_URL = 'http://localhost:8000/api';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Intentar restaurar sesión de localStorage al cargar
  useEffect(() => {
    const savedToken = localStorage.getItem('casetech_token');
    const savedUser = localStorage.getItem('casetech_user');
    
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (correo: string, contrasena: string) => {
    setError(null);
    try {
      // Usar formulario x-www-form-urlencoded como requiere OAuth2 en el Backend
      const formData = new URLSearchParams();
      formData.append('username', correo);
      formData.append('password', contrasena);

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Error al iniciar sesión. Verifica tus credenciales.');
      }

      const data = await response.json();
      setToken(data.access_token);
      setUser(data.user);
      
      // Persistir token de forma segura
      localStorage.setItem('casetech_token', data.access_token);
      localStorage.setItem('casetech_user', JSON.stringify(data.user));
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Error de red en el servidor.';
      setError(errMsg);
      throw err;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('casetech_token');
    localStorage.removeItem('casetech_user');
  };

  // Función auxiliar genérica para llamadas HTTP protegidas
  const apiCall = async <T,>(endpoint: string, options: RequestInit = {}): Promise<T> => {
    const headers = new Headers(options.headers || {});
    
    // Inyectar JWT Token si está disponible
    const currentToken = token || localStorage.getItem('casetech_token');
    if (currentToken) {
      headers.set('Authorization', `Bearer ${currentToken}`);
    }
    
    if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      logout();
      throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Ocurrió un error al procesar la solicitud.');
    }

    if (response.status === 204) {
      return {} as T;
    }

    return response.json() as Promise<T>;
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading, error, apiCall }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};
