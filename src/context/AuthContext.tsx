'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';

interface DecodedToken {
  userId: string;
  email: string;
  userType: string;
  exp: number;
}

interface User {
  id?: string;
  email?: string;
  userType?: string;
}

interface AuthContextType {
  user: User | null;
  login: (userData: User, token: string) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // ✅ Restore user on refresh
  useEffect(() => {
    const token = localStorage.getItem('token');

    if (token) {
      try {
        const decoded: DecodedToken = jwtDecode(token);

        // 🔥 Check token expiry
        if (decoded.exp * 1000 < Date.now()) {
          localStorage.removeItem('token');
        } else {
          setUser({
            id: decoded.userId,
            email: decoded.email,
            userType: decoded.userType
          });
        }
      } catch {
        localStorage.removeItem('token');
      }
    }

    setLoading(false);
  }, []);

  // ✅ Login
  const login = (userData: User, token: string) => {
    localStorage.setItem('token', token);

    const decoded: DecodedToken = jwtDecode(token);

    setUser({
      id: decoded.userId,
      email: decoded.email,
      userType: decoded.userType
    });
  };

  // ✅ Logout
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

// ✅ Hook
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}