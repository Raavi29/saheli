// src/context/index.jsx
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../api';

// ── Theme ─────────────────────────────────────────────────────
export const ThemeCtx = createContext({ dark: false, toggle: () => {} });
export const useTheme = () => useContext(ThemeCtx);

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => localStorage.getItem('saheli_dark') === 'true');
  const toggle = () => setDark(d => { localStorage.setItem('saheli_dark', !d); return !d; });
  return <ThemeCtx.Provider value={{ dark, toggle }}>{children}</ThemeCtx.Provider>;
}

// ── Auth ──────────────────────────────────────────────────────
export const AuthCtx = createContext({ user: null, login: async () => {}, logout: () => {} });
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(() => { try { return JSON.parse(localStorage.getItem('saheli_user')); } catch { return null; } });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const login = useCallback(async (email, password) => {
    setLoading(true); setError('');
    try {
      const { data } = await authAPI.login(email, password);
      localStorage.setItem('saheli_token', data.token);
      localStorage.setItem('saheli_user',  JSON.stringify({ ...data.user, saheliProfile: data.saheliProfile }));
      setUser({ ...data.user, saheliProfile: data.saheliProfile });
      return { ok: true };
    } catch (err) {
      const msg = err.response?.data?.error || 'Login failed';
      setError(msg);
      return { ok: false, error: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  // Quick demo login — bypasses API for offline demo
  const demoLogin = useCallback((acc) => {
    const fake = { id: acc.id, name: acc.name, name_hi: acc.name_hi, email: acc.email, role: acc.role, area: acc.area };
    localStorage.setItem('saheli_token', 'demo_token_' + acc.role);
    localStorage.setItem('saheli_user',  JSON.stringify(fake));
    setUser(fake);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('saheli_token');
    localStorage.removeItem('saheli_user');
    setUser(null);
  }, []);

  return (
    <AuthCtx.Provider value={{ user, login, demoLogin, logout, loading, error, setError }}>
      {children}
    </AuthCtx.Provider>
  );
}

// ── Language ──────────────────────────────────────────────────
export const LangCtx = createContext({ lang: 'en', setLang: () => {} });
export const useLang = () => useContext(LangCtx);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('saheli_lang') || 'en');
  const changeLang = (l) => { setLang(l); localStorage.setItem('saheli_lang', l); };
  return <LangCtx.Provider value={{ lang, setLang: changeLang }}>{children}</LangCtx.Provider>;
}
