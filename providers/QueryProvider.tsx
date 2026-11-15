'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { subscribeStore } from '@/lib/mock/store';

/**
 * Lightweight zero-dependency async query hook backed by the reactive mock store.
 * Avoids requiring @tanstack/react-query when npm install is offline while keeping
 * clean loading/error/refetch semantics and automatic re-fetch on store mutations.
 */
export function useMockQuery<T>(
  queryKey: readonly unknown[],
  fetcher: () => Promise<T>,
  options?: { subscribeToStore?: boolean; enabled?: boolean }
) {
  const subscribeToStore = options?.subscribeToStore ?? true;
  const enabled = options?.enabled ?? true;
  let serializedKey: string;
  try {
    serializedKey = JSON.stringify(queryKey);
  } catch {
    serializedKey = String(queryKey.map((k) => (typeof k === 'object' && k !== null ? (k as any).value ?? (k as any).id ?? '[obj]' : String(k))));
  }

  const [data, setData] = useState<T | undefined>(undefined);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);
  const fetcherRef = useRef(fetcher);
  const mountedRef = useRef(true);
  const seqRef = useRef(0);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const execute = useCallback(
    async (silent = false) => {
      if (!enabled) return;
      const reqId = ++seqRef.current;
      if (!silent) {
        setIsFetching(true);
      }
      setError(null);
      try {
        const result = await fetcherRef.current();
        if (mountedRef.current && reqId === seqRef.current) {
          setData(result);
          setHasLoaded(true);
          setIsFetching(false);
        }
      } catch (err) {
        if (mountedRef.current && reqId === seqRef.current) {
          setError(err instanceof Error ? err : new Error('Failed to load data'));
          setHasLoaded(true);
          setIsFetching(false);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [serializedKey, enabled]
  );

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) void execute(false);
    });
    return () => {
      cancelled = true;
    };
  }, [execute, enabled]);

  useEffect(() => {
    if (!subscribeToStore || !enabled) return undefined;
    return subscribeStore(() => {
      void execute(true);
    });
  }, [subscribeToStore, enabled, execute]);

  const refetch = useCallback(() => execute(true), [execute]);
  const isLoading = enabled && !hasLoaded && data === undefined;

  return { data, isLoading, isFetching, error, refetch };
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
