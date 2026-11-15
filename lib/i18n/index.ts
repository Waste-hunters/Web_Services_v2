import { en } from './en';
import { rw } from './rw';
import type { Language } from '@/types/admin';

export type I18nDictionary = typeof en;

export const DICTIONARIES: Record<Language, I18nDictionary> = {
  en,
  rw: rw as unknown as I18nDictionary,
};

export function getDictionary(language: Language): I18nDictionary {
  return DICTIONARIES[language] ?? en;
}

export function formatTemplate(
  template: string,
  vars?: Record<string, string | number>
): string {
  if (!vars) return template;
  return Object.entries(vars).reduce((acc, [key, value]) => {
    return acc.split(`{${key}}`).join(String(value));
  }, template);
}

export function lookupKey(dict: I18nDictionary, path: string): string {
  const parts = path.split('.');
  let current: unknown = dict;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return path;
    }
  }
  return typeof current === 'string' ? current : path;
}

export function translate(
  language: Language,
  path: string,
  vars?: Record<string, string | number>
): string {
  const dict = getDictionary(language);
  let resolved = lookupKey(dict, path);
  if (resolved === path && language !== 'en') {
    resolved = lookupKey(en, path);
  }
  return formatTemplate(resolved, vars);
}

export { en, rw };

