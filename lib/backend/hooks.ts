"use client";
import { useCallback, useEffect, useState } from "react";
import { backend, type Envelope } from "./client";
import { useToast } from "@/providers/ToastProvider";

export function useBackend<T>(path: string | null) {
  const [response, setResponse] = useState<Envelope<T> | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const { error: notify } = useToast();
  useEffect(() => {
    const changed = () => setRevision((value) => value + 1);
    window.addEventListener("wastenet:data-changed", changed);
    return () => window.removeEventListener("wastenet:data-changed", changed);
  }, []);
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setResponse(null);
    backend<T>(path, { signal: controller.signal })
      .then((value) => {
        if (!controller.signal.aborted) setResponse(value);
      })
      .catch((failure) => {
        if (controller.signal.aborted) return;
        const issue =
          failure instanceof Error
            ? failure
            : new Error("Unable to load this information.");
        setError(issue);
        notify("Could not load data", issue.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [path, revision, notify]);
  return {
    data: response?.data,
    meta: response?.meta,
    error,
    loading: path !== null && loading,
    reload: useCallback(() => setRevision((value) => value + 1), []),
  };
}
