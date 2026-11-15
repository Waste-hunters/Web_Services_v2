'use client';

import React, { useEffect } from 'react';
import { AuthProvider } from './AuthProvider';
import { I18nProvider } from './I18nProvider';
import { QueryProvider } from './QueryProvider';
import { ThemeProvider } from './ThemeProvider';
import { ToastProvider } from './ToastProvider';
import { initPortalEventHandlers } from '@/lib/events/handlers';

export function AdminProviders({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    initPortalEventHandlers();
  }, []);

  return (
    <QueryProvider>
      <ThemeProvider>
        <I18nProvider>
          <AuthProvider>
            <ToastProvider>{children}</ToastProvider>
          </AuthProvider>
        </I18nProvider>
      </ThemeProvider>
    </QueryProvider>
  );
}

