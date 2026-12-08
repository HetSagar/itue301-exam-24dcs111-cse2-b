import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);
const TOKEN_KEY = 'swiftparcel-token';
const CUSTOMER_KEY = 'swiftparcel-customer';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [customer, setCustomer] = useState(() => {
    try { return JSON.parse(localStorage.getItem(CUSTOMER_KEY) || 'null'); } catch { return null; }
  });

  const login = useCallback((nextToken, nextCustomer) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(nextCustomer));
    setToken(nextToken);
    setCustomer(nextCustomer);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(CUSTOMER_KEY);
    setToken(null);
    setCustomer(null);
  }, []);

  const value = useMemo(() => ({ customer, token, role: customer?.role || null, login, logout }), [customer, token, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
