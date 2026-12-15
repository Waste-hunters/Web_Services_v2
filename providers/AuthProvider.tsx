"use client";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { AdminSession } from "@/types/admin";
import { currentSession } from "@/lib/api/auth";

interface AuthContextValue {
  session: AdminSession | null;
  ready: boolean;
  authError: Error | null;
  setSession: (session: AdminSession | null) => void;
  logout: () => Promise<void>;
  markPasswordChanged: () => void;
  retrySession: () => void;
}
const AuthContext = createContext<AuthContextValue>({
  session: null,
  ready: false,
  authError: null,
  setSession: () => {},
  logout: async () => {},
  markPasswordChanged: () => {},
  retrySession: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, updateSession] = useState<AdminSession | null>(null);
  const [ready, setReady] = useState(false);
  const [authError, setAuthError] = useState<Error | null>(null);
  const [revision, setRevision] = useState(0);
  const version = useRef(0);
  const setSession = useCallback((value: AdminSession | null) => {
    version.current++;
    updateSession(value);
    setReady(true);
    setAuthError(null);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    const expectedVersion = version.current;
    for (const key of [
      "wastenet.session",
      "wastenet_role",
      "wastenet_token",
      "wastenet_registered_orgs",
      "wastenet_org_profile",
      "wastenet.admin.demoPassword",
    ]) {
      try {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      } catch {}
    }
    setAuthError(null);
    currentSession(controller.signal)
      .then((value) => {
        if (!controller.signal.aborted && version.current === expectedVersion)
          updateSession(value);
      })
      .catch((error) => {
        if (!controller.signal.aborted && version.current === expectedVersion)
          setAuthError(
            error instanceof Error
              ? error
              : new Error("Unable to verify your session."),
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setReady(true);
      });
    return () => controller.abort();
  }, [revision]);
  useEffect(() => {
    const expired = () => setSession(null);
    window.addEventListener("wastenet:unauthorized", expired);
    return () => window.removeEventListener("wastenet:unauthorized", expired);
  }, [setSession]);
  const logout = useCallback(async () => {
    const response = await fetch("/api/session", {
      method: "DELETE",
      credentials: "same-origin",
    });
    if (!response.ok) throw new Error("Sign-out failed. Please try again.");
    setSession(null);
  }, [setSession]);
  return (
    <AuthContext.Provider
      value={{
        session,
        ready,
        authError,
        setSession,
        logout,
        markPasswordChanged: () => {},
        retrySession: () => setRevision((value) => value + 1),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  return useContext(AuthContext);
}
