import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from '../api/client';

const THEME_KEY = 'mahalaxmi_theme_v1';

const DEFAULT_PUBLIC = {
  settings: {
    shopName: 'MahaLaxmi Cycles',
    phone: '9998597798',
    whatsapp: '9537272718',
    email: 'tusharparekh222@gmail.com',
    address: 'Shop 10, Sudarshan Shopping Center, Balapir Road, Opposite Adalaj Post Office, Adalaj, Gandhinagar, Gujarat, 382421',
    hours: 'Mon – Sun: 9:00 AM – 8:30 PM',
    mapsQuery: 'Shop 10, Sudarshan Shopping Center, Balapir Road, Opposite Adalaj Post Office, Adalaj, Gandhinagar, Gujarat, 382421',
    logoUrl: ''
  },
  categories: [],
  products: []
};

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'light');
  const [toasts, setToasts] = useState([]);
  const [modal, setModal] = useState(null);
  const [loadingPublic, setLoadingPublic] = useState(true);
  const [publicError, setPublicError] = useState('');
  const [publicData, setPublicData] = useState(DEFAULT_PUBLIC);
  const [token, setToken] = useState(() => getStoredToken());
  const [adminUser, setAdminUser] = useState(null);
  const [adminData, setAdminData] = useState(null);
  const [loadingAdmin, setLoadingAdmin] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 310);
  }, []);

  const toast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type, leaving: false }]);
    setTimeout(() => dismissToast(id), 4000);
  }, [dismissToast]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      toast(next === 'dark' ? 'Dark mode enabled' : 'Light mode enabled', 'info');
      return next;
    });
  }, [toast]);

  const openModal = useCallback((title, renderBody, large = false) => {
    setModal({ title, renderBody, large });
  }, []);

  const closeModal = useCallback(() => {
    document.body.classList.remove('printing-modal');
    setModal(null);
  }, []);

  const refreshPublic = useCallback(async () => {
    setLoadingPublic(true);
    setPublicError('');
    try {
      const res = await api.getPublicBootstrap();
      if (res.data) setPublicData(res.data);
    } catch (err) {
      setPublicError(err?.message || 'Unable to connect to store server');
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  const refreshAdmin = useCallback(async () => {
    const activeToken = getStoredToken();
    if (!activeToken) {
      setAdminData(null);
      setAdminUser(null);
      return null;
    }
    setLoadingAdmin(true);
    try {
      const [meRes, bootRes] = await Promise.all([api.me(), api.getAdminBootstrap()]);
      setAdminUser(meRes.data);
      setAdminData(bootRes.data);
      return bootRes.data;
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        setStoredToken('', false);
        setToken('');
        setAdminUser(null);
        setAdminData(null);
      }
      throw err;
    } finally {
      setLoadingAdmin(false);
    }
  }, []);

  useEffect(() => {
    refreshPublic();
  }, [refreshPublic]);

  useEffect(() => {
    if (token) {
      refreshAdmin().catch(() => {});
    }
  }, [token, refreshAdmin]);

  const login = useCallback(async (username, password, remember) => {
    const res = await api.login({ username, password, remember });
    const auth = res.data;
    setStoredToken(auth.token, remember);
    setToken(auth.token);
    setAdminUser({ id: auth.adminId, name: auth.name, usernames: auth.usernames });
    await refreshAdmin();
    return auth;
  }, [refreshAdmin]);

  const logout = useCallback(() => {
    setStoredToken('', false);
    setToken('');
    setAdminUser(null);
    setAdminData(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        toasts,
        toast,
        dismissToast,
        modal,
        openModal,
        closeModal,
        loadingPublic,
        publicError,
        publicData,
        refreshPublic,
        token,
        adminUser,
        adminData,
        loadingAdmin,
        login,
        logout,
        refreshAdmin
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
