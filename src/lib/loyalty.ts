// Keep these numbers in sync with supabase/migrations/20261127000000_customers_and_loyalty.sql

export const WELCOME_POINTS = 50;
export const REFERRAL_POINTS = 100;

export type TierId = 'silver' | 'gold' | 'platinum';

export interface Tier {
  id: TierId;
  name: string;
  min: number;
  multiplier: number;
  perks: string[];
  /** Tailwind classes for the membership card */
  card: string;
  badge: string;
}

export const TIERS: Tier[] = [
  {
    id: 'silver',
    name: 'فضية',
    min: 0,
    multiplier: 1,
    perks: ['نقطة لكل دينار', `${WELCOME_POINTS} نقطة هدية عند التسجيل`, 'هدية في عيد ميلادك'],
    card: 'from-[var(--tier-silver-1)] to-[var(--tier-silver-2)]',
    badge: 'bg-paper-3 text-ink',
  },
  {
    id: 'gold',
    name: 'ذهبية',
    min: 1000,
    multiplier: 1.25,
    perks: ['1.25 نقطة لكل دينار', 'أولوية في المواعيد', 'عروض حصرية للأعضاء'],
    card: 'from-[var(--tier-gold-1)] to-[var(--tier-gold-2)]',
    badge: 'bg-gold-light text-ink',
  },
  {
    id: 'platinum',
    name: 'بلاتينية',
    min: 3000,
    multiplier: 1.5,
    perks: ['1.5 نقطة لكل دينار', 'استشارة بشرة مجانية كل موسم', 'هدايا ومفاجآت خاصة'],
    card: 'from-[var(--tier-plat-1)] to-[var(--tier-plat-2)]',
    badge: 'bg-brand-100 text-brand-800',
  },
];

export function tierFor(lifetimePoints: number): Tier {
  return [...TIERS].reverse().find((t) => lifetimePoints >= t.min) ?? TIERS[0];
}

export function nextTier(lifetimePoints: number): Tier | null {
  return TIERS.find((t) => t.min > lifetimePoints) ?? null;
}

export function pointsFor(amount: number, lifetimePoints: number): number {
  return Math.floor(amount * tierFor(lifetimePoints).multiplier);
}

/**
 * Normalise a Libyan mobile number to digits only, e.g. "218924275555".
 * Accepts 09x..., 9x..., +2189x..., 002189x...
 */
export function normalizePhone(input: string): string | null {
  // Accept Arabic-Indic digits too
  let d = input
    .replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)))
    .replace(/[^\d]/g, '')
    .replace(/^00/, '');
  if (d.startsWith('218')) d = d.slice(3);
  if (d.startsWith('0')) d = d.slice(1);
  if (!/^9[1-5]\d{7}$/.test(d)) return null;
  return '218' + d;
}

export function formatPhone(normalized: string): string {
  if (!/^218\d{9}$/.test(normalized)) return normalized;
  const local = normalized.replace(/^218/, '0');
  return `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
}

/** Customers log in with their phone; Supabase Auth needs an email, so we derive one. */
export function phoneToAuthEmail(normalized: string): string {
  return `${normalized}@customers.manalaljamal.com`;
}

export const numberFmt = new Intl.NumberFormat('ar-LY');
export const dateFmt = new Intl.DateTimeFormat('ar-LY', { day: 'numeric', month: 'long', year: 'numeric' });

/** Today's date as YYYY-MM-DD in the visitor's local time zone. */
export function localToday(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
