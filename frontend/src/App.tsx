import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './views/Login';
import Dashboard from './views/Dashboard';
import Proveedores from './views/Proveedores';
import Pedidos from './views/Pedidos';
import Envios from './views/Envios';

type ViewType = 'dashboard' | 'proveedores' | 'pedidos' | 'envios';

const MainLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'proveedores':
        return <Proveedores />;
      case 'pedidos':
        return <Pedidos />;
      case 'envios':
        return <Envios />;
      default:
        return <Dashboard />;
    }
  };

  const getRoleName = (rolId: number) => {
    switch (rolId) {
      case 1: return 'Administrador';
      case 2: return 'Operador Logístico';
      case 3: return 'Proveedor';
      default: return 'Cliente';
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar de Navegación */}
      <aside className="sidebar">
        <div className="brand-section">
          <span className="brand-logo">📦</span>
          <span className="brand-name">CaseTech SCM</span>
        </div>

        <nav className="sidebar-nav">
          <div
            className={`nav-item ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentView('dashboard')}
          >
            <span>📊</span>
            <span className="nav-text">Dashboard</span>
          </div>

          <div
            className={`nav-item ${currentView === 'proveedores' ? 'active' : ''}`}
            onClick={() => setCurrentView('proveedores')}
          >
            <span>🤝</span>
            <span className="nav-text">Proveedores</span>
          </div>

          <div
            className={`nav-item ${currentView === 'pedidos' ? 'active' : ''}`}
            onClick={() => setCurrentView('pedidos')}
          >
            <span>📋</span>
            <span className="nav-text">Pedidos y Compras</span>
          </div>

          <div
            className={`nav-item ${currentView === 'envios' ? 'active' : ''}`}
            onClick={() => setCurrentView('envios')}
          >
            <span>🚚</span>
            <span className="nav-text">Logística / Envíos</span>
          </div>
        </nav>

        <div className="sidebar-footer">
          <button onClick={logout} className="btn btn-secondary" style={{ width: '100%', padding: '10px' }}>
            🚪 Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Área de Contenido Principal */}
      <main className="main-content">
        <header className="main-header">
          <div className="header-title">
            <h1 style={{ textTransform: 'capitalize' }}>
              {currentView === 'dashboard' ? 'Panel de Control' : currentView}
            </h1>
            <p>Monitoreo en tiempo real del inventario y logística</p>
          </div>

          {user && (
            <div className="user-profile">
              <div className="user-avatar">
                {user.primer_nombre[0].toUpperCase()}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '14px', fontWeight: 'bold' }}>
                  {user.primer_nombre} {user.segundo_nombre || ''}
                </span>
                <span style={{ fontSize: '11px', color: 'var(--accent-secondary)' }}>
                  {getRoleName(user.id_rol)}
                </span>
              </div>
            </div>
          )}
        </header>

        {/* Renderizado dinámico de la vista activa */}
        <section style={{ animation: 'fadeIn 0.5s ease-out' }}>
          {renderView()}
        </section>
      </main>
    </div>
  );
};

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0b0f19',
        color: '#fff'
      }}>
        Cargando interfaz...
      </div>
    );
  }

  // Si no está autenticado, renderiza Login. De lo contrario, la aplicación completa.
  return user ? <MainLayout /> : <Login />;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
