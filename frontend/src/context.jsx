import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { get, hasToken, post, setToken, whenSignedOut } from './api';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const saved = (key, fallback) => localStorage.getItem(key) ?? fallback;

export function AppProvider({ children }) {
  const [lang, setLang] = useState(() => (saved('saheli_lang', 'en') === 'hi' ? 'hi' : 'en'));
  const [dark, setDark] = useState(() => saved('saheli_dark', 'false') === 'true');
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!hasToken());

  useEffect(() => { localStorage.setItem('saheli_lang', lang); document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { localStorage.setItem('saheli_dark', dark); document.documentElement.dataset.theme = dark ? 'dark' : 'light'; }, [dark]);

  useEffect(() => {
    whenSignedOut(() => setUser(null));
    if (hasToken()) get('/auth/me').then((d) => setUser(d.user)).catch(() => {}).finally(() => setReady(true));
    // A Saheli's link looks like ?ref=sunita. Remember it so she is credited when the visitor orders.
    const ref = new URLSearchParams(window.location.search).get('ref');
    if (ref) {
      localStorage.setItem('saheli_ref', ref);
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  const enter = useCallback(async (path, body) => {
    const data = await post(path, body);
    setToken(data.token);
    setUser(data.user);
  }, []);
  const value = useMemo(() => ({
    user, ready, lang, dark,
    t: (en, hi) => (lang === 'hi' ? hi : en),
    // The Hindi field when there is one, otherwise the English one: name(shop, 'shop') reads shop_hi or shop.
    name: (row, field = 'name') => (lang === 'hi' && row[`${field}_hi`]) || row[field],
    toggleLang: () => setLang((l) => (l === 'hi' ? 'en' : 'hi')),
    toggleDark: () => setDark((d) => !d),
    signIn: (email, password) => enter('/auth/login', { email, password }),
    register: (form) => enter('/auth/register', form),
    signOut: () => { setToken(null); setUser(null); },
  }), [user, ready, lang, dark, enter]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Loads something when the page opens, and again whenever reload() is called or `every` seconds pass. */
export function useLoad(path, every = 0) {
  const [state, setState] = useState({ data: null, error: '' });
  const reload = useCallback(
    () => get(path).then((data) => setState({ data, error: '' })).catch((err) => setState((s) => ({ ...s, error: err.message }))),
    [path],
  );
  useEffect(() => {
    reload();
    if (!every) return undefined;
    const id = setInterval(() => { if (!document.hidden) reload(); }, every * 1000);
    return () => clearInterval(id);
  }, [reload, every]);
  return { ...state, reload };
}

/** Runs a button's work once at a time and keeps what went wrong. */
export function useAction(after) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (work) => {
    setBusy(true);
    setError('');
    try {
      await work();
      await after?.();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, run };
}
