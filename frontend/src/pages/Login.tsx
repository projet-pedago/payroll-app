import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, isLoading } = useAuth();

  const handleLogin = () => {
    login();
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f4f6f9', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 28 }}>
        <div style={{ width: 32, height: 32, borderRadius: 7, background: 'linear-gradient(135deg,#1a237e,#3b4fd8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>💼</div>
        <span style={{ fontWeight: 800, fontSize: 17, color: '#1a237e' }}>PayRollHub</span>
      </div>

      <div style={{ background: '#fff', borderRadius: 14, padding: '28px 32px', width: 360, boxShadow: '0 4px 24px rgba(0,0,0,.09)', border: '1px solid #e8ecf0' }}>
        <h2 style={{ fontWeight: 800, fontSize: 18, color: '#111827', marginBottom: 4, textAlign: 'center' }}>Welcome back</h2>
        <p style={{ fontSize: 12, color: '#9ca3af', textAlign: 'center', marginBottom: 22 }}>
          Connectez-vous en toute sécurité avec Auth0
        </p>

        <button
          onClick={handleLogin}
          disabled={isLoading}
          style={{
            width: '100%',
            padding: '11px 0',
            borderRadius: 8,
            border: 'none',
            background: isLoading ? '#9ca3af' : 'linear-gradient(135deg,#1a237e,#3b4fd8)',
            color: '#fff',
            fontWeight: 700,
            fontSize: 14,
            cursor: isLoading ? 'not-allowed' : 'pointer',
            marginTop: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
          }}
        >
          {isLoading ? (
            <>Connexion en cours...</>
          ) : (
            <>
              🔐 Se connecter avec Auth0
            </>
          )}
        </button>

        <div style={{ marginTop: 18, padding: '10px 14px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, fontSize: 11, color: '#166534', textAlign: 'center' }}>
          🔒 <strong>Authentification sécurisée</strong><br />
          Connexion via Google, GitHub, ou email
        </div>
      </div>
    </div>
  );
}