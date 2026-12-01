import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** False when the site runs without Supabase keys (e.g. a local preview). */
export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase = createClient(
  url || 'https://placeholder.supabase.co',
  anonKey || 'placeholder-anon-key',
);

/** Turn Supabase / Postgres error messages into something a customer can read. */
export function friendlyError(err: unknown): string {
  const msg = (err as { message?: string })?.message ?? '';
  if (!isSupabaseConfigured) return 'الموقع غير متصل بقاعدة البيانات حالياً. حاولي لاحقاً أو تواصلي معنا عبر واتساب.';
  if (/Invalid login credentials/i.test(msg)) return 'رقم الهاتف أو كلمة المرور غير صحيحة.';
  if (/already registered|already exists|duplicate key.*phone/i.test(msg)) return 'هذا الرقم مسجّل مسبقاً. سجّلي الدخول بدلاً من ذلك.';
  if (/Password should be/i.test(msg)) return 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.';
  if (/phone taken/i.test(msg)) return 'هذا الرقم مسجّل بحساب آخر. سجّلي الدخول برقمك وكلمة المرور، أو تواصلي معنا عبر واتساب.';
  if (/invalid phone/i.test(msg)) return 'رقم الهاتف غير صحيح. مثال: 0924275555';
  if (/insufficient points/i.test(msg)) return 'رصيد النقاط غير كافٍ.';
  if (/already completed/i.test(msg)) return 'تم إكمال هذا الحجز مسبقاً.';
  if (/not allowed/i.test(msg)) return 'ليست لديك صلاحية لهذا الإجراء.';
  if (/Failed to fetch|NetworkError/i.test(msg)) return 'تعذّر الاتصال. تحققي من الإنترنت وحاولي مجدداً.';
  return 'حدث خطأ غير متوقع. حاولي مرة أخرى.';
}
