import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types/auth';
import { authService } from '../services/authService';

interface AuthContextType {
  user: User;
  role: UserRole;
  switchRole: (newRole: UserRole) => void;
  login: (email: string, role: UserRole, name?: string) => void;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User>(() => authService.getCurrentUser());

  useEffect(() => {
    const unsubscribe = authService.subscribe((newUser) => {
      setUser(newUser);
    });
    return unsubscribe;
  }, []);

  const switchRole = (newRole: UserRole) => {
    const updatedUser = authService.switchRole(newRole);
    setUser(updatedUser);
  };

  const login = (email: string, role: UserRole, name?: string) => {
    const loggedUser = authService.login(email, role, name);
    setUser(loggedUser);
  };

  const logout = () => {
    authService.logout();
    setUser(authService.getCurrentUser());
  };

  const updateProfile = (updates: Partial<User>) => {
    const updated = authService.updateProfile(updates);
    setUser(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user.role,
        switchRole,
        login,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
