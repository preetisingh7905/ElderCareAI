import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../api/api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { auth.getSession().then((u) => { setUser(u); setLoading(false); }); }, []);
  const value = {
    user, loading,
    async login(phone, pw) { const u = await auth.login(phone, pw); await auth.saveSession(u); setUser(u); },
    async signup(u) { const n = await auth.signup(u); await auth.saveSession(n); setUser(n); },
    async update(p) { const n = await auth.updateProfile({ ...user, ...p }); await auth.saveSession(n); setUser(n); },
    async logout() { await auth.clearSession(); setUser(null); },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
