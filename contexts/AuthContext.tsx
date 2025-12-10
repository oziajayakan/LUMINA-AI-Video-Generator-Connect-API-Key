import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { checkApiKeyAvailability, promptApiKeySelection } from '../services/geminiService';

interface AuthContextType {
  user: User | null;
  login: () => void;
  logout: () => void;
  isAuthenticated: boolean;
  hasApiKey: boolean;
  selectApiKey: () => Promise<void>;
  resetApiKey: () => void;
  deductCredits: (amount: number) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [hasApiKey, setHasApiKey] = useState(false);

  useEffect(() => {
    // Simulate checking for a logged-in user from localStorage
    const storedUser = localStorage.getItem('lumina_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
        // Auto-login a demo user if none exists
        const demoUser: User = {
            id: 'demo-123',
            username: 'CreativeDirector',
            credits: 50,
            isAdmin: true
        };
        setUser(demoUser);
        localStorage.setItem('lumina_user', JSON.stringify(demoUser));
    }

    // Check API key status
    checkApiKeyAvailability().then(setHasApiKey);
  }, []);

  const login = () => {
    // Mock login
    const newUser: User = { id: 'user-' + Date.now(), username: 'NewUser', credits: 20, isAdmin: false };
    setUser(newUser);
    localStorage.setItem('lumina_user', JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('lumina_user');
  };

  const selectApiKey = async () => {
    const success = await promptApiKeySelection();
    if (success) {
      setHasApiKey(true);
    }
  };

  const resetApiKey = () => {
    setHasApiKey(false);
  };

  const deductCredits = (amount: number): boolean => {
    if (!user) return false;
    if (user.credits < amount) return false;
    
    const updatedUser = { ...user, credits: user.credits - amount };
    setUser(updatedUser);
    localStorage.setItem('lumina_user', JSON.stringify(updatedUser));
    return true;
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      logout, 
      isAuthenticated: !!user,
      hasApiKey,
      selectApiKey,
      resetApiKey,
      deductCredits
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};