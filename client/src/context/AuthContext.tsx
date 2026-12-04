import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { UserProfile } from '../types';
import { authApi, getStoredToken, setStoredToken } from '../services/apiClient';

interface AuthContextValue {
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  user: UserProfile | null;
  avatarInitials: string;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: { name?: string; email?: string }) => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function getInitials(name?: string): string {
  if (!name) return 'US';
  return (
    name
      .trim()
      .split(/\s+/)
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'US'
  );
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);

  const hydrateSession = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setIsAuthLoading(false);
      return;
    }
    try {
      const data = await authApi.me();
      setUser(data.user);
    } catch {
      setStoredToken(null);
      setUser(null);
    } finally {
      setIsAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrateSession();
  }, [hydrateSession]);

  const login = async (email: string, password: string, rememberMe = true) => {
    const data = await authApi.login({ email, password, rememberMe });
    setUser(data.user);
  };

  const signup = async (name: string, email: string, password: string) => {
    const data = await authApi.register({ name, email, password });
    setUser(data.user);
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
  };

  const updateProfile = async (updates: { name?: string; email?: string }) => {
    const data = await authApi.updateProfile(updates);
    setUser(data.user);
  };

  const deleteAccount = async () => {
    await authApi.deleteAccount();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: Boolean(user),
        isAuthLoading,
        user,
        avatarInitials: getInitials(user?.name),
        login,
        signup,
        logout,
        updateProfile,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
