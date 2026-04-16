import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) { setError('Veuillez remplir tous les champs.'); return; }
    if (mode === 'signup' && password !== confirm) { setError('Les mots de passe ne correspondent pas.'); return; }
    login({ username, role: 'admin' });
  };

  const inp: React.CSSProperties = {
    width: '100%', padding: '10px 12px', borderRadius: 8, boxSizing: 'border-box',
    border: '1px solid #d1d5db', fontSize: 13, outline: 'none', background: '#fff', color: '#111827',
  };
  const lbl: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 5 };

  return (
    <div style={{ minHeight: '100vh', background: '#f4f6f9', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', paddingTop: 40 }}>

      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 28 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 7,
          background: 'linear-gradient(135deg,#1a237e,#3b4fd8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
        }}>💼</div>
        <span style={{ fontWeight: 800, fontSize: 17, color: '#1a237e' }}>PayRollHub</span>
      </div>

      {/* Card */}
      <div style={{
        background: '#fff', borderRadius: 14, padding: '28px 32px', width: 360,
        boxShadow: '0 4px 24px rgba(0,0,0,.09)', border: '1px solid #e8ecf0',
      }}>
        <h2 style={{ fontWeight: 800, fontSize: 18, color: '#111827', marginBottom: 4, textAlign: 'center' }}>
          {mode === 'signin' ? 'Welcome back' : 'Create an account'}
        </h2>
        <p style={{ fontSize: 12, color: '#9ca3af', textAlign: 'center', marginBottom: 22 }}>
          {mode === 'signin' ? 'Enter your credentials to access your account.' : 'Enter your details to get started'}
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 14 }}>
            <label style={lbl}>Email</label>
            <input style={inp} type="text" placeholder="name@example.com" value={username}
              onChange={e => { setUsername(e.target.value); setError(''); }} />
          </div>
          <div style={{ marginBottom: mode === 'signup' ? 14 : 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
              <label style={{ ...lbl, marginBottom: 0 }}>Password</label>
              {mode === 'signin' && <a href="#" style={{ fontSize: 11, color: '#3b4fd8' }}>Forgot password?</a>}
            </div>
            <input style={inp} type="password" placeholder="••••••••" value={password}
              onChange={e => { setPassword(e.target.value); setError(''); }} />
          </div>
          {mode === 'signup' && (
            <>
              <div style={{ marginBottom: 14 }}>
                <label style={lbl}>Confirm Password</label>
                <input style={inp} type="password" placeholder="••••••••" value={confirm}
                  onChange={e => { setConfirm(e.target.value); setError(''); }} />
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={lbl}>Role</label>
                <select style={{ ...inp }}>
                  <option>Employee</option><option>HR Manager</option><option>Admin</option>
                </select>
              </div>
            </>
          )}

          {error && (
            <div style={{ padding: '8px 12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, marginBottom: 12, fontSize: 12, color: '#dc2626' }}>
              {error}
            </div>
          )}

          <button type="submit" style={{
            width: '100%', padding: '11px 0', borderRadius: 8, border: 'none',
            background: 'linear-gradient(135deg,#1a237e,#3b4fd8)',
            color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer', marginTop: 4,
          }}>{mode === 'signin' ? 'Sign In' : 'Create Account'}</button>
        </form>

        <p style={{ textAlign: 'center', fontSize: 12, color: '#6b7280', marginTop: 18 }}>
          {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
          <button onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); }}
            style={{ background: 'none', border: 'none', color: '#3b4fd8', fontWeight: 600, cursor: 'pointer', fontSize: 12, padding: 0 }}>
            {mode === 'signin' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}