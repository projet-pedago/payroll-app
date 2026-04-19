import { createContext, useState, useContext, type ReactNode, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import type { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: () => void;
  logout: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const {
    user: auth0User,
    loginWithRedirect,
    logout: auth0Logout,
    isLoading,
    isAuthenticated,
    getAccessTokenSilently
  } = useAuth0();

  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (isAuthenticated && auth0User) {
      // Convertir l'utilisateur Auth0 vers notre format User
      const convertedUser: User = {
        id: auth0User.sub || '',
        username: auth0User.nickname || auth0User.name || '',
        role: auth0User['https://payroll-app/role'] || 'employee' // Rôle personnalisé depuis Auth0
      };
      setUser(convertedUser);

      // Stocker le token pour les appels API
      getAccessTokenSilently().then(token => {
        localStorage.setItem('token', token);
      }).catch(console.error);
    } else {
      setUser(null);
      localStorage.removeItem('token');
    }
  }, [auth0User, isAuthenticated, getAccessTokenSilently]);

  const login = () => {
    loginWithRedirect();
  };

  const logout = () => {
    auth0Logout({ logoutParams: { returnTo: window.location.origin } });
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      isLoading,
      isAuthenticated
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être dans AuthProvider');
  return ctx;
};