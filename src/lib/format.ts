import type { Lang } from '../types';

const localeByLang: Record<Lang, string> = { en: 'en-US', fr: 'fr-FR', ar: 'ar-MA' };

export function formatPrice(amount: number, lang: Lang): string {
  const value = new Intl.NumberFormat(localeByLang[lang], { maximumFractionDigits: 0 }).format(amount);
  if (lang === 'ar') return `${value} د.م.`;
  return `${value} MAD`;
}

export function formatNumber(value: number, lang: Lang): string {
  return new Intl.NumberFormat(localeByLang[lang], { maximumFractionDigits: 0 }).format(value);
}

export function formatCurrencyParts(amount: number, lang: Lang): { value: string; currency: string } {
  const value = new Intl.NumberFormat(localeByLang[lang], { maximumFractionDigits: 0 }).format(amount);
  return { value, currency: lang === 'ar' ? 'د.م.' : 'MAD' };
}

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
