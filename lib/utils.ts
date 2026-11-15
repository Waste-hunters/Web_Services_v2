export type ClassValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassValue[]
  | Record<string, boolean | null | undefined>;

function flattenClasses(input: ClassValue, out: string[]): void {
  if (!input) return;
  if (typeof input === 'string' || typeof input === 'number') {
    const str = String(input).trim();
    if (str) out.push(str);
    return;
  }
  if (Array.isArray(input)) {
    for (const item of input) flattenClasses(item, out);
    return;
  }
  if (typeof input === 'object') {
    for (const [key, value] of Object.entries(input)) {
      if (value) out.push(key);
    }
  }
}

export function cn(...inputs: ClassValue[]): string {
  const tokens: string[] = [];
  for (const input of inputs) flattenClasses(input, tokens);
  return tokens.join(' ');
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'WA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const LOWER = 'abcdefghijkmnopqrstuvwxyz';
const DIGITS = '23456789';
const SYMBOLS = '@#$%&*!';

export function generatePassword(length = 12): string {
  const safeLength = Math.max(8, Math.min(32, length));
  const pool = UPPER + LOWER + DIGITS + SYMBOLS;
  const required = [
    UPPER[Math.floor(Math.random() * UPPER.length)],
    LOWER[Math.floor(Math.random() * LOWER.length)],
    DIGITS[Math.floor(Math.random() * DIGITS.length)],
    SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
  ];
  const chars = [...required];
  for (let i = required.length; i < safeLength; i += 1) {
    chars.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

import type { AlertSource } from '@/types/admin';

type CsvCell = string | number | boolean | null | undefined;
export interface CsvColumnSpec<T extends Record<string, CsvCell>> {
  key: keyof T;
  header: string;
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: CsvCell[][]
): void;
export function downloadCsv<T extends Record<string, CsvCell>>(
  filename: string,
  rows: T[],
  columns: CsvColumnSpec<T>[]
): void;
export function downloadCsv<T extends Record<string, CsvCell>>(
  filename: string,
  arg2: string[] | T[],
  arg3: CsvCell[][] | CsvColumnSpec<T>[]
): void {
  const escapeCell = (val: CsvCell): string => {
    const str = val === null || val === undefined ? '' : String(val);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  let headerLabels: string[];
  let rowMatrix: CsvCell[][];

  if (arg3.length > 0 && !Array.isArray(arg3[0])) {
    const cols = arg3 as CsvColumnSpec<T>[];
    const records = arg2 as T[];
    headerLabels = cols.map((c) => c.header);
    rowMatrix = records.map((row) => cols.map((c) => row[c.key]));
  } else {
    headerLabels = arg2 as string[];
    rowMatrix = arg3 as CsvCell[][];
  }

  const lines = [
    headerLabels.map(escapeCell).join(','),
    ...rowMatrix.map((row) => row.map(escapeCell).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function getAlertSourceHref(source: AlertSource): string {
  switch (source.kind) {
    case 'bin':
      return `/admin/bins?search=${encodeURIComponent(source.label)}`;
    case 'area':
      return `/admin/areas?search=${encodeURIComponent(source.label)}`;
    case 'company':
      return source.id ? `/admin/companies/${source.id}` : '/admin/companies';
    case 'user':
      return `/admin/users?search=${encodeURIComponent(source.label)}`;
    case 'system':
    default:
      return '/admin/settings';
  }
}

export function formatPhoneRwanda(digits: string): string {
  const cleaned = digits.replace(/\D/g, '').slice(0, 9);
  if (cleaned.length <= 3) return cleaned;
  if (cleaned.length <= 6) return `${cleaned.slice(0, 3)} ${cleaned.slice(3)}`;
  return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
}
