'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Language } from '@/types/admin';
import { getDictionary, translate, type I18nDictionary } from '@/lib/i18n';
import { getStore, mutateStore, subscribeStore } from '@/lib/mock/store';

const LANG_STORAGE_KEY = 'wastrica.lang';

interface I18nContextValue {
  language: Language;
  dict: I18nDictionary;
  setLanguage: (lang: Language) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue>({
  language: 'en',
  dict: getDictionary('en'),
  setLanguage: () => {},
  t: (key, vars) => translate('en', key, vars),
});

function readSavedLanguage(): Language {
  try {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (stored === 'en' || stored === 'rw') return stored;
    return getStore().settings.general.defaultLanguage;
  } catch {
    return 'en';
  }
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) setLanguageState(readSavedLanguage());
    });

    const unsubscribe = subscribeStore(() => {
      setLanguageState(readSavedLanguage());
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore
    }
    mutateStore((db) => {
      db.settings.general.defaultLanguage = lang;
    });
  }, []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(language, key, vars),
    [language]
  );

  const dict = getDictionary(language);

  return (
    <I18nContext.Provider value={{ language, dict, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
