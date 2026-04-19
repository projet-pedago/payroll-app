import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) { setError('Veuillez remplir tous les champs.'); return; }
    setLoading(true); setError('');
    try {
      await login(username, password);
    } catch {
      setError('Identifiants incorrects. Essayez admin / admin123');
    } finally {
      setLoading(false);
    }
  };

  const inp: React.CSSProperties = {
    width: '100%', padding: '10px 12px', borderRadius: 8, boxSizing: 'border-box',
    border: '1px solid #d1d5db', fontSize: 13, outline: 'none', background: '#fff', color: '#111827',
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f4f6f9', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 28 }}>
        <div style={{ width: 32, height: 32, borderRadius: 7, background: 'linear-gradient(135deg,#1a237e,#3b4fd8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>💼</div>
        <span style={{ fontWeight: 800, fontSize: 17, color: '#1a237e' }}>PayRollHub</span>
      </div>

      <div style={{ background: '#fff', borderRadius: 14, padding: '28px 32px', width: 360, boxShadow: '0 4px 24px rgba(0,0,0,.09)', border: '1px solid #e8ecf0' }}>
        <h2 style={{ fontWeight: 800, fontSize: 18, color: '#111827', marginBottom: 4, textAlign: 'center' }}>Welcome back</h2>
        <p style={{ fontSize: 12, color: '#9ca3af', textAlign: 'center', marginBottom: 22 }}>Enter your credentials to access your account.</p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 5 }}>Username</label>
            <input style={inp} type="text" placeholder="admin" value={username}
              onChange={e => { setUsername(e.target.value); setError(''); }} />
          </div>
          <div style={{ marginBottom: 8 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 5 }}>Password</label>
            <input style={inp} type="password" placeholder="••••••••" value={password}
              onChange={e => { setPassword(e.target.value); setError(''); }} />
          </div>

          {error && (
            <div style={{ padding: '8px 12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, marginBottom: 12, fontSize: 12, color: '#dc2626' }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} style={{
            width: '100%', padding: '11px 0', borderRadius: 8, border: 'none',
            background: loading ? '#9ca3af' : 'linear-gradient(135deg,#1a237e,#3b4fd8)',
            color: '#fff', fontWeight: 700, fontSize: 14, cursor: loading ? 'not-allowed' : 'pointer', marginTop: 8,
          }}>
            {loading ? 'Connexion…' : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: 18, padding: '10px 14px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, fontSize: 11, color: '#166534', textAlign: 'center' }}>
          💡 <strong>admin</strong> / <strong>admin123</strong>
        </div>
      </div>
    </div>
  );
}