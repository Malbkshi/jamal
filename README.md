# مركز منال الجمال — Website & نادي الجمال loyalty program

Next.js 15 + Tailwind + Supabase. Arabic, right-to-left.

## What's in it

| Page | Who | What |
|---|---|---|
| `/` `/services` `/about` `/contact` `/esthemax` | everyone | marketing pages |
| `/booking` | everyone | book one or more services; guests can book without an account |
| `/loyalty` | everyone | how the loyalty club works, tiers, rewards, FAQ, terms |
| `/account/register` `/account/login` | customers | sign up / in with **phone number + password** |
| `/account` | customers | membership card, points, tier progress, redeem rewards, reward codes, bookings, points history, invite friends, profile |
| `/admin` | staff | bookings (confirm → mark visit done → points awarded), customers (search, adjust points), reward codes (mark used / cancel + refund), rewards catalogue |

### Loyalty rules
- 50 points welcome gift on sign-up
- 1 point per 1 LYD paid — ×1.25 at **Gold** (1,000 lifetime points), ×1.5 at **Platinum** (3,000)
- 100 points to a customer when a friend she invited completes her first visit
- Points are awarded only when staff mark a booking as completed and enter the amount paid
- Bookings are matched to accounts by phone number, so guests who sign up later keep their history

The rules live in `supabase/migrations/20261127000000_customers_and_loyalty.sql` (source of truth) and are mirrored for display in `src/lib/loyalty.ts`.

## Setup

1. **Environment** — copy `.env.example` to `.env.local` and fill in your Supabase URL and anon key.
2. **Database** — in Supabase → SQL Editor, run
   `supabase/migrations/20261127000000_customers_and_loyalty.sql`. It is safe to run more than once and upgrades the existing `bookings` table in place.
3. **Turn off email confirmation** — Supabase → Authentication → Sign In / Providers → Email → disable *Confirm email*. Customers sign in with their phone number (the site turns it into an internal email address), so there is no inbox to confirm.
4. **Create a staff login** — Authentication → Users → *Add user* (email + password, auto-confirm). Then in the SQL editor:
   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'staff@example.com';
   ```
   Sign in at `/admin/login`.
5. **Run**
   ```bash
   npm install
   npm run dev
   ```

## Staff workflow
1. New online bookings appear under **الحجوزات → بانتظار التأكيد**. Press **تأكيد الموعد** after confirming with the customer (WhatsApp link on each booking).
2. After the visit press **تمت الزيارة**, enter the amount actually paid → points are added automatically.
3. When a customer shows a reward code (e.g. `MJ-H4K9TP`), search it under **أكواد المكافآت** and press **تم الاستخدام**.
4. Add or change rewards under **المكافآت**; they appear on `/loyalty` and in customer accounts immediately.

## Security notes
- Row-level security: customers can read only their own profile, bookings, points and codes. The old policy that let anyone read all bookings (names + phone numbers) is removed by the migration.
- Points can only change through database functions (`complete_booking`, `adjust_points`, `redeem_reward`, `set_redemption_status`); customers cannot edit their balance.

## Phone app (install to home screen)
The site is a Progressive Web App: Android visitors get an **تثبيت التطبيق** button, iPhone (Safari) visitors get step-by-step "Add to Home Screen" instructions. The installed app opens on the customer's membership card. Files: `src/app/manifest.ts`, `public/sw.js`, `public/offline.html`, `src/components/install-prompt.tsx`.

## Google Wallet loyalty card
Customers on Android see **أضيفي البطاقة إلى Google Wallet** under their membership card. The card shows name, tier, points and a QR code with the member code (staff can type that code into the admin customer search). Points on the card refresh when the customer opens her account and after staff complete a visit, adjust points or cancel a reward code.

The button stays hidden until these Vercel environment variables are set (server-only, Production):

| Variable | Where to get it |
|---|---|
| `GOOGLE_WALLET_ISSUER_ID` | pay.google.com/business/console → Google Wallet API → Issuer ID |
| `GOOGLE_WALLET_SERVICE_ACCOUNT_EMAIL` | `client_email` in the service-account JSON key |
| `GOOGLE_WALLET_PRIVATE_KEY` | `private_key` in the same JSON key (mark it **Sensitive**) |

Setup: create the issuer account → in Google Cloud enable the *Google Wallet API* and create a service account + JSON key → in the Wallet console *Users* page invite the service-account email as **Developer** → add the three variables in Vercel and redeploy. Until Google approves the issuer for publishing, only accounts listed as test users can save the card.
