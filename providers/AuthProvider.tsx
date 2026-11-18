'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { AdminSession } from '@/types/admin';
import { SESSION_STORAGE_KEY } from '@/lib/api/auth';

interface AuthContextValue {
  session: AdminSession | null;
  ready: boolean;
  setSession: (session: AdminSession | null) => void;
  logout: () => void;
  markPasswordChanged: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  ready: false,
  setSession: () => {},
  logout: () => {},
  markPasswordChanged: () => {},
});

function readStoredSession(): AdminSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw =
      window.localStorage.getItem(SESSION_STORAGE_KEY) ??
      window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AdminSession;
      if (
        parsed &&
        (parsed.role === 'admin' ||
          parsed.role === 'company' ||
          parsed.role === 'district' ||
          parsed.role === 'organization' ||
          parsed.role === 'buyer' ||
          parsed.role === 'developer') &&
        parsed.email
      ) {
        return parsed;
      }
    }
    const legacyRole = window.localStorage.getItem('wastrica_role');
    const legacyToken = window.localStorage.getItem('wastrica_token');
    if (legacyRole === 'admin' && legacyToken) {
      return {
        userId: 'usr-0001',
        name: 'Eric Mugisha',
        email: 'admin@wastrica.rw',
        role: 'admin',
        mustChangePassword: false,
        rememberMe: true,
        signedInAt: new Date().toISOString(),
      };
    }
    if (legacyRole === 'organization' && legacyToken) {
      return {
        userId: 'usr-org-001',
        name: 'Amina Ingabire',
        email: 'organization@wastrica.rw',
        role: 'organization',
        organizationId: 'org-umutuzo',
        organizationName: 'Umutuzo Grand Hotel',
        mustChangePassword: false,
        rememberMe: true,
        signedInAt: new Date().toISOString(),
      };
    }
    if (legacyRole === 'district' && legacyToken) {
      return {
        userId: 'usr-district-001',
        name: 'Claudine Mukamana',
        email: 'district@wastrica.rw',
        role: 'district',
        districtId: 'dist-gasabo',
        sector: 'Kimironko',
        mustChangePassword: false,
        rememberMe: true,
        signedInAt: new Date().toISOString(),
      };
    }
    if (legacyRole === 'company' && legacyToken) {
      return {
        userId: 'usr-company-001',
        name: 'Aline Uwase',
        email: 'company@wastrica.rw',
        role: 'company',
        companyId: 'comp-002',
        companyName: 'Kigali Green Collect Ltd',
        mustChangePassword: false,
        rememberMe: true,
        signedInAt: new Date().toISOString(),
      };
    }
    if (legacyRole === 'developer' && legacyToken) {
      return {
        userId: 'usr-dev-001',
        name: 'Didier Habimana',
        email: 'developer@wastrica.rw',
        role: 'developer',
        mustChangePassword: false,
        rememberMe: true,
        signedInAt: new Date().toISOString(),
      };
    }
  } catch {
    return null;
  }
  return null;
}

function writeStoredSession(session: AdminSession | null): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    if (session) {
      const serialized = JSON.stringify(session);
      if (session.rememberMe) {
        window.localStorage.setItem(SESSION_STORAGE_KEY, serialized);
      } else {
        window.sessionStorage.setItem(SESSION_STORAGE_KEY, serialized);
      }
      window.localStorage.setItem('wastrica_role', session.role);
      window.localStorage.setItem('wastrica_token', `mock-admin-${session.userId}`);
    } else {
      window.localStorage.removeItem('wastrica_role');
      window.localStorage.removeItem('wastrica_token');
    }
  } catch {
    // Ignore storage failures
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSessionState] = useState<AdminSession | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setSessionState(readStoredSession());
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const setSession = useCallback((next: AdminSession | null) => {
    setSessionState(next);
    writeStoredSession(next);
  }, []);

  const logout = useCallback(() => {
    setSessionState(null);
    writeStoredSession(null);
  }, []);

  const markPasswordChanged = useCallback(() => {
    setSessionState((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, mustChangePassword: false };
      writeStoredSession(updated);
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ session, ready, setSession, logout, markPasswordChanged }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
