import { NextResponse } from 'next/server';
import { googleWalletEnabled, syncCard, type WalletProfile } from '@/lib/google-wallet';
import { supabaseForRequest } from '@/lib/supabase-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Refresh the points shown on a saved Google Wallet card.
 * Body: { profileId?: string } — customers may sync only themselves; staff may sync anyone
 * (enforced by row-level security on `profiles`).
 */
export async function POST(request: Request) {
  if (!googleWalletEnabled) return NextResponse.json({ status: 'disabled' });
  const auth = await supabaseForRequest(request);
  if (!auth) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as { profileId?: string };
  const id = body.profileId || auth.user.id;
  const { data: profile } = await auth.client
    .from('profiles')
    .select('id, full_name, points, lifetime_points, referral_code')
    .eq('id', id)
    .maybeSingle();
  if (!profile) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  try {
    return NextResponse.json({ status: await syncCard(profile as WalletProfile) });
  } catch {
    return NextResponse.json({ status: 'error' }, { status: 502 });
  }
}
