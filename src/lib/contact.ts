import site from '../data/site.json';
import { t, type Lang } from '../i18n/ui';

export const tel = `tel:${site.phone.e164}`;

/** WhatsApp booking link with a pre-written message; falls back to the phone until a WhatsApp number exists. */
export function bookHref(lang: Lang): string {
  const n = (site.whatsapp.e164 || '').replace(/[^\d]/g, '');
  if (!n) return tel;
  return `https://wa.me/${n}?text=${encodeURIComponent(t(lang, 'whatsapp.text'))}`;
}
export const hasWhatsapp = Boolean((site.whatsapp.e164 || '').replace(/[^\d]/g, ''));

export function price(raw: number | string | null | undefined, lang: Lang): string {
  // the CMS may save an empty field as "" rather than null
  const value = raw === null || raw === undefined || raw === '' ? NaN : Number(raw);
  if (Number.isNaN(value)) return '€ —';
  const s = new Intl.NumberFormat(lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-DE' : 'it-IT', {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2,
  }).format(value);
  return `€ ${s}`;
}
