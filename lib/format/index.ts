import type { Language } from '@/types/admin';

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const LONG_MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS_EN = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const WEEKDAYS_RW = [
  'Ku Cyumweru',
  'Kuwa Mbere',
  'Kuwa Kabiri',
  'Kuwa Gatatu',
  'Kuwa Kane',
  'Kuwa Gatanu',
  'Kuwa Gatandatu',
];

const LONG_MONTHS_RW = [
  'Mutarama',
  'Gashyantare',
  'Werurwe',
  'Mata',
  'Gicurasi',
  'Kamena',
  'Nyakanga',
  'Kanama',
  'Nzeli',
  'Ukwakira',
  'Ugushyingo',
  'Ukuboza',
];

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatDate(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return '—';
  const day = d.getDate();
  const month = SHORT_MONTHS[d.getMonth()];
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatLiveBannerDate(date: Date, lang: Language = 'en'): string {
  if (lang === 'rw') {
    const weekday = WEEKDAYS_RW[date.getDay()];
    const day = date.getDate();
    const month = LONG_MONTHS_RW[date.getMonth()];
    const year = date.getFullYear();
    return `${weekday}, ${day} ${month} ${year}`;
  }
  const weekday = WEEKDAYS_EN[date.getDay()];
  const day = date.getDate();
  const month = LONG_MONTHS_EN[date.getMonth()];
  const year = date.getFullYear();
  return `${weekday}, ${day} ${month} ${year}`;
}

export function formatCurrencyRwf(amount: number): string {
  return `RWF ${formatNumber(Math.round(amount))}`;
}

export function formatWeight(kg: number, unit: 'kg' | 'tons' = 'kg'): string {
  if (unit === 'tons') {
    return `${(kg / 1000).toFixed(1)} t`;
  }
  return `${formatNumber(Math.round(kg))} kg`;
}

export function formatRelativeTime(iso: string | undefined, lang: Language = 'en'): string {
  if (!iso) return lang === 'rw' ? 'Nta na rimwe' : 'Never';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.max(0, Math.floor(diffMs / 60000));
  if (diffMin < 1) return lang === 'rw' ? 'Ubu nyine' : 'Just now';
  if (diffMin < 60) return lang === 'rw' ? `Hashize iminota ${diffMin}` : `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return lang === 'rw' ? `Hashize amasaha ${diffHours}` : `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return lang === 'rw' ? `Hashize iminsi ${diffDays}` : `${diffDays}d ago`;
  return formatDate(date);
}

