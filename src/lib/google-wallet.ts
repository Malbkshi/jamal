import 'server-only';
import { createSign } from 'crypto';
import { tierFor } from './loyalty';

/**
 * Google Wallet loyalty cards.
 *
 * Needs three server-only environment variables (Vercel → Settings → Environment Variables):
 *   GOOGLE_WALLET_ISSUER_ID              numeric issuer id from pay.google.com/business/console
 *   GOOGLE_WALLET_SERVICE_ACCOUNT_EMAIL  client_email from the service-account JSON key
 *   GOOGLE_WALLET_PRIVATE_KEY            private_key from the same JSON (keep the \n line breaks)
 */

const issuerId = process.env.GOOGLE_WALLET_ISSUER_ID;
const saEmail = process.env.GOOGLE_WALLET_SERVICE_ACCOUNT_EMAIL;
const privateKey = process.env.GOOGLE_WALLET_PRIVATE_KEY?.replace(/\\n/g, '\n');

export const googleWalletEnabled = Boolean(issuerId && saEmail && privateKey);

const classId = () => `${issuerId}.nadi_aljamal`;
const objectId = (profileId: string) => `${issuerId}.m_${profileId.replace(/-/g, '')}`;

export interface WalletProfile {
  id: string;
  full_name: string;
  points: number;
  lifetime_points: number;
  referral_code: string;
}

function b64url(input: Buffer | string) {
  return (typeof input === 'string' ? Buffer.from(input, 'utf8') : input).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function signJwt(payload: Record<string, unknown>) {
  const header = { alg: 'RS256', typ: 'JWT' };
  const body = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(payload))}`;
  const signature = createSign('RSA-SHA256').update(body).sign(privateKey!);
  return `${body}.${b64url(signature)}`;
}

function loyaltyClass(siteUrl: string) {
  return {
    id: classId(),
    issuerName: 'مركز منال الجمال',
    programName: 'نادي الجمال',
    programLogo: {
      sourceUri: { uri: `${siteUrl}/icons/icon-512.png` },
      contentDescription: { defaultValue: { language: 'ar', value: 'منال الجمال' } },
    },
    hexBackgroundColor: '#A82568',
    reviewStatus: 'UNDER_REVIEW',
    localizedIssuerName: { defaultValue: { language: 'ar', value: 'مركز منال الجمال' } },
    localizedProgramName: { defaultValue: { language: 'ar', value: 'نادي الجمال' } },
  };
}

function objectFields(p: WalletProfile) {
  return {
    loyaltyPoints: { label: 'النقاط', balance: { int: p.points } },
    textModulesData: [{ id: 'tier', header: 'العضوية', body: tierFor(p.lifetime_points).name }],
  };
}

function loyaltyObject(p: WalletProfile, siteUrl: string) {
  return {
    id: objectId(p.id),
    classId: classId(),
    state: 'ACTIVE',
    accountId: p.referral_code,
    accountName: p.full_name,
    barcode: { type: 'QR_CODE', value: p.referral_code, alternateText: p.referral_code },
    linksModuleData: { uris: [{ uri: `${siteUrl}/account`, description: 'حسابي في نادي الجمال', id: 'account' }] },
    ...objectFields(p),
  };
}

/** "Add to Google Wallet" link. Creates the class and the customer's card on first save. */
export function saveUrl(p: WalletProfile, siteUrl: string) {
  const jwt = signJwt({
    iss: saEmail,
    aud: 'google',
    typ: 'savetowallet',
    origins: [siteUrl],
    payload: { loyaltyClasses: [loyaltyClass(siteUrl)], loyaltyObjects: [loyaltyObject(p, siteUrl)] },
  });
  return `https://pay.google.com/gp/v/save/${jwt}`;
}

let cachedToken: { value: string; exp: number } | null = null;

async function accessToken() {
  if (cachedToken && cachedToken.exp > Date.now() + 60_000) return cachedToken.value;
  const now = Math.floor(Date.now() / 1000);
  const assertion = signJwt({
    iss: saEmail,
    scope: 'https://www.googleapis.com/auth/wallet_object.issuer',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  });
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
  });
  if (!res.ok) throw new Error(`google token ${res.status}`);
  const json = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = { value: json.access_token, exp: Date.now() + json.expires_in * 1000 };
  return json.access_token;
}

/** Push the latest points/tier to a card the customer already saved. No-op if she hasn't. */
export async function syncCard(p: WalletProfile): Promise<'updated' | 'not_saved'> {
  const res = await fetch(
    `https://walletobjects.googleapis.com/walletobjects/v1/loyaltyObject/${encodeURIComponent(objectId(p.id))}`,
    {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${await accessToken()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(objectFields(p)),
    },
  );
  if (res.status === 404) return 'not_saved';
  if (!res.ok) throw new Error(`google wallet patch ${res.status}`);
  return 'updated';
}
