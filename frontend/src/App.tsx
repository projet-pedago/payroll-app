import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import PrivateRoute from './PrivateRoute';
import Login from './pages/Login.tsx';
import Dashboard from './pages/Dashboard.tsx';
import Employees from './pages/Employees.tsx';

const S = {
  sidebar: {
    width: 220, minWidth: 220,
    background: 'linear-gradient(180deg, #1a237e 0%, #283593 60%, #1565c0 100%)',
    display: 'flex' as const, flexDirection: 'column' as const,
    height: '100vh', position: 'sticky' as const, top: 0,
  } as React.CSSProperties,
};

const NAV = [
  { to: '/dashboard', label: 'Dashboard',  icon: '⊞' },
  { to: '/employees', label: 'Employees',  icon: '👤' },
  { to: '/reports',   label: 'Reports',    icon: '📋' },
  { to: '/settings',  label: 'Settings',   icon: '⚙️' },
];

const Sidebar = () => {
  const { user, logout } = useAuth();
  const loc = useLocation();
  if (!user) return null;
  return (
    <aside style={S.sidebar}>
      {/* Logo */}
      <div style={{ padding: '22px 20px 18px', borderBottom: '1px solid rgba(255,255,255,.12)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 8,
            background: 'rgba(255,255,255,.15)', border: '1px solid rgba(255,255,255,.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
          }}>💼</div>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, lineHeight: 1.2 }}>PayRollFlow</div>
            <div style={{ color: 'rgba(255,255,255,.5)', fontSize: 10 }}>● HR Admin</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {NAV.map(({ to, label, icon }) => {
          const active = loc.pathname === to;
          return (
            <Link key={to} to={to} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '9px 12px', borderRadius: 8,
              color: active ? '#fff' : 'rgba(255,255,255,.6)',
              background: active ? 'rgba(72,199,142,.25)' : 'transparent',
              fontWeight: active ? 600 : 400, fontSize: 13,
              borderLeft: active ? '3px solid #48c78e' : '3px solid transparent',
              transition: 'all .15s',
            }}>
              <span style={{ fontSize: 15 }}>{icon}</span>
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Switch role */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,.1)' }}>
        <button style={{
          width: '100%', padding: '8px 0', borderRadius: 8, marginBottom: 12,
          background: 'rgba(255,255,255,.1)', border: '1px solid rgba(255,255,255,.15)',
          color: 'rgba(255,255,255,.8)', fontSize: 12, fontWeight: 500, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        }}>👤 Switch to Employee</button>

        {/* User row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'linear-gradient(135deg,#48c78e,#3273dc)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 700, fontSize: 13, flexShrink: 0,
          }}>{user.username[0].toUpperCase()}</div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div style={{ color: '#fff', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user.username}
            </div>
            <div style={{ color: 'rgba(255,255,255,.45)', fontSize: 10 }}>Admin</div>
          </div>
          <button onClick={logout} style={{
            background: 'none', border: 'none', color: 'rgba(255,255,255,.4)',
            cursor: 'pointer', fontSize: 14, padding: 4,
          }} title="Logout">↩</button>
        </div>
      </div>
    </aside>
  );
};

const AppLayout = () => {
  const { user, isLoading, isAuthenticated } = useAuth();

  // Afficher un écran de chargement pendant l'initialisation Auth0
  if (isLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#f4f6f9',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ fontSize: 18, color: '#1a237e', marginBottom: 16 }}>
          🔐 Initialisation Auth0...
        </div>
        <div style={{
          width: 40,
          height: 40,
          border: '4px solid #e8ecf0',
          borderTop: '4px solid #1a237e',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Rediriger vers le dashboard si authentifié
  if (isAuthenticated && !user) {
    return <Navigate to="/dashboard" />;
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {user && <Sidebar />}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {user && <Topbar />}
        <main style={{ flex: 1, overflowY: 'auto', background: '#f4f6f9' }}>
          <Routes>
            <Route path="/login"      element={<Login />} />
            <Route path="/dashboard"  element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/employees"  element={<PrivateRoute><Employees /></PrivateRoute>} />
            <Route path="*"           element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

const Topbar = () => {
  const loc = useLocation();
  const titles: Record<string, string> = {
    '/dashboard': 'HR Admin Dashboard',
    '/employees': 'Employee Management',
    '/reports':   'Reports',
    '/settings':  'Settings',
  };
  return (
    <header style={{
      height: 52, background: '#fff', borderBottom: '1px solid #e8ecf0',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 24px', flexShrink: 0,
    }}>
      <span style={{ fontWeight: 600, fontSize: 14, color: '#1a1d23' }}>
        {titles[loc.pathname] ?? 'PayRollFlow'}
      </span>
      <span style={{ fontSize: 18, cursor: 'pointer' }}>🔔</span>
    </header>
  );
};

export default function App() {
  return <AppLayout />;
}