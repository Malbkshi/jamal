'use client';

import { supabase } from './supabase';

/** Fire-and-forget: refresh the Google Wallet card of `profileId` (or the signed-in user). */
export async function syncWalletCard(profileId?: string) {
  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) return;
    await fetch('/api/wallet/google/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(profileId ? { profileId } : {}),
      keepalive: true,
    });
  } catch {
    // Wallet sync is best-effort; the website is always the source of truth.
  }
}
