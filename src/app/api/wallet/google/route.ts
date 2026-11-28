import { NextResponse } from 'next/server';
import { googleWalletEnabled, saveUrl, type WalletProfile } from '@/lib/google-wallet';
import { supabaseForRequest } from '@/lib/supabase-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function siteUrl(request: Request) {
  return process.env.NEXT_PUBLIC_BASE_URL || new URL(request.url).origin;
}

/** Is Google Wallet configured? (Lets the page decide whether to show the button.) */
export async function GET() {
  return NextResponse.json({ enabled: googleWalletEnabled });
}

/** Returns the signed "Add to Google Wallet" link for the signed-in customer. */
export async function POST(request: Request) {
  if (!googleWalletEnabled) return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  const auth = await supabaseForRequest(request);
  if (!auth) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { data: profile } = await auth.client
    .from('profiles')
    .select('id, full_name, points, lifetime_points, referral_code')
    .eq('id', auth.user.id)
    .maybeSingle();
  if (!profile) return NextResponse.json({ error: 'no_profile' }, { status: 404 });

  return NextResponse.json({ url: saveUrl(profile as WalletProfile, siteUrl(request)) });
}
