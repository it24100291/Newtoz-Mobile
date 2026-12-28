import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { login as loginWithPassword } from './authService';
import { clearSession, getSession, saveSession } from './tokenStorage';

const AuthContext = createContext(null);

const ROLE_TO_PORTAL = Object.freeze({
  STUDENT: 'student',
  TEACHER: 'tutor',
  PARENT: 'parent',
});

export function portalForRole(role) {
  return ROLE_TO_PORTAL[String(role || '').trim().toUpperCase()] ?? null;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let active = true;
    getSession()
      .then((saved) => {
        if (!active) return;
        if (saved && portalForRole(saved.user.role)) {
          setSession({ ...saved, portal: portalForRole(saved.user.role) });
        }
        else if (saved) return clearSession();
      })
      .catch(() => {
        if (active) setSession(null);
      })
      .finally(() => {
        if (active) setIsReady(true);
      });
    return () => { active = false; };
  }, []);

  const login = useCallback(async (email, password) => {
    const result = await loginWithPassword(email, password);
    const portal = portalForRole(result.user.role);
    if (!portal) {
      throw new Error('This account role is not supported in the mobile app.');
    }

    const user = {
      id: result.user.id,
      tenantId: result.user.tenantId,
      email: result.user.email,
      firstName: result.user.firstName,
      lastName: result.user.lastName,
      role: result.user.role,
      isActive: result.user.isActive,
      emailVerified: result.user.emailVerified,
    };
    const nextSession = {
      ...result,
      user,
      portal,
      expiresAt: Date.now() + result.tokens.expiresInSeconds * 1000,
    };
    try {
      await saveSession({
        accessToken: result.tokens.accessToken,
        refreshToken: result.tokens.refreshToken,
        expiresInSeconds: result.tokens.expiresInSeconds,
        user,
      });
    } catch {
      throw new Error('Could not securely save your sign-in. Please try again.');
    }
    setSession(nextSession);
    return { portal, user: result.user };
  }, []);

  const logout = useCallback(async () => {
    try {
      await clearSession();
    } finally {
      setSession(null);
    }
  }, []);

  useEffect(() => {
    if (!session?.expiresAt) return undefined;
    const remainingMs = session.expiresAt - Date.now();
    if (remainingMs <= 0) {
      void logout().catch(() => {});
      return undefined;
    }
    const timeout = setTimeout(() => { void logout().catch(() => {}); }, remainingMs);
    return () => clearTimeout(timeout);
  }, [logout, session?.expiresAt]);

  const value = useMemo(() => ({
    isReady,
    isAuthenticated: Boolean(session),
    user: session?.user ?? null,
    portal: session?.portal ?? null,
    login,
    logout,
  }), [isReady, login, logout, session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
