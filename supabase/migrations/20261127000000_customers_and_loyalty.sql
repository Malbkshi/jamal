-- =====================================================================
-- Manal Al Jamal — customer accounts + loyalty program
--
-- Run once in the Supabase SQL editor (or `supabase db push`).
-- Safe to re-run: every object is created with IF NOT EXISTS / OR REPLACE.
--
-- Loyalty rules (keep in sync with src/lib/loyalty.ts):
--   * 1 point per 1 LYD paid, multiplied by tier (Silver 1x, Gold 1.25x, Platinum 1.5x)
--   * Tier is based on lifetime points: Gold from 1000, Platinum from 3000
--   * 50 welcome points on sign-up
--   * 100 points to the referrer when a referred friend completes her first visit
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Admins
-- ---------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  role       text not null default 'admin',
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;

drop policy if exists "admin_users read own" on public.admin_users;
create policy "admin_users read own" on public.admin_users
  for select using (user_id = auth.uid());

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid() and role = 'admin');
$$;

-- ---------------------------------------------------------------------
-- Services (seed / refresh the catalogue so prices are available in SQL)
-- ---------------------------------------------------------------------
create table if not exists public.services (
  id text primary key,
  title text not null,
  description text not null,
  long_description text,
  price numeric(10,2) not null,
  duration text not null,
  category text not null,
  image_url text,
  features text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.services enable row level security;

insert into public.services (id, title, description, price, duration, category, image_url) values
  ('facial-care',        'العناية بالبشرة',     'علاجات متخصصة للعناية بالبشرة', 120, '60 دقيقة',  'skin',   '/images/services/cleaning.png'),
  ('hair-removal-laser', 'إزالة الشعر بالليزر', 'إزالة الشعر بالليزر',           200, '120 دقيقة', 'hair',   '/images/services/hairremoval.png'),
  ('body-treatments',    'علاجات الجسم',        'برامج العناية بالجسم',          150, '60 دقيقة',  'body',   '/images/services/cleaning.png'),
  ('anti-aging',         'مكافحة الشيخوخة',     'علاجات مكافحة الشيخوخة',        180, '120 دقيقة', 'skin',   '/images/services/antiaging.png'),
  ('bride-packages',     'باقات العروس',        'باقات العروس',                   250, '120 دقيقة', 'bridal', '/images/services/pride.png'),
  ('plasma-therapy',     'علاج البلازما',       'علاج البلازما',                  180, '120 دقيقة', 'skin',   '/images/services/plazma.png'),
  ('esthemax',           'جلسات Esthemax',      'جلسات Esthemax',                 200, '120 دقيقة', 'skin',   '/images/services/esthemax.png')
on conflict (id) do update set title = excluded.title, price = excluded.price, duration = excluded.duration;

-- ---------------------------------------------------------------------
-- Customer profiles (one per auth user)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  full_name       text not null,
  phone           text not null unique,
  birthday        date,
  points          integer not null default 0 check (points >= 0),
  lifetime_points integer not null default 0,
  referral_code   text not null unique,
  referred_by     uuid references public.profiles(id) on delete set null,
  referral_rewarded boolean not null default false,
  created_at      timestamptz not null default now()
);
alter table public.profiles enable row level security;

drop policy if exists "profiles read own or admin" on public.profiles;
create policy "profiles read own or admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

-- Customers may only edit their name and birthday; points change only through the functions below.
revoke update on public.profiles from anon, authenticated;
grant update (full_name, birthday) on public.profiles to authenticated;

-- ---------------------------------------------------------------------
-- Points ledger
-- ---------------------------------------------------------------------
create table if not exists public.loyalty_transactions (
  id            uuid primary key default gen_random_uuid(),
  profile_id    uuid not null references public.profiles(id) on delete cascade,
  points        integer not null,
  kind          text not null check (kind in ('welcome','visit','referral','redeem','refund','adjust')),
  description   text,
  booking_id    uuid,
  redemption_id uuid,
  created_by    uuid,
  created_at    timestamptz not null default now()
);
create index if not exists loyalty_transactions_profile_idx on public.loyalty_transactions(profile_id, created_at desc);
alter table public.loyalty_transactions enable row level security;

drop policy if exists "ledger read own or admin" on public.loyalty_transactions;
create policy "ledger read own or admin" on public.loyalty_transactions
  for select using (profile_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------
-- Rewards catalogue
-- ---------------------------------------------------------------------
create table if not exists public.rewards (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text,
  points_cost integer not null check (points_cost > 0),
  active      boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);
alter table public.rewards enable row level security;

drop policy if exists "rewards public read" on public.rewards;
create policy "rewards public read" on public.rewards
  for select using (active or public.is_admin());

drop policy if exists "rewards admin write" on public.rewards;
create policy "rewards admin write" on public.rewards
  for all using (public.is_admin()) with check (public.is_admin());

insert into public.rewards (title, description, points_cost, sort_order)
select * from (values
  ('خصم 20 دينار',              'خصم على أي خدمة في زيارتك القادمة',          200, 1),
  ('جلسة تنظيف بشرة مجانية',    'جلسة عناية بالبشرة كاملة هدية منّا',          600, 2),
  ('منتج Esthemax هدية',        'اختاري منتجاً من مجموعة Esthemax',           900, 3),
  ('جلسة ليزر منطقة صغيرة',     'جلسة إزالة شعر بالليزر لمنطقة صغيرة',        1200, 4)
) as v(title, description, points_cost, sort_order)
where not exists (select 1 from public.rewards);

-- ---------------------------------------------------------------------
-- Redemptions
-- ---------------------------------------------------------------------
create table if not exists public.redemptions (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  reward_id   uuid references public.rewards(id) on delete set null,
  reward_title text not null,
  points_cost integer not null,
  code        text not null unique,
  status      text not null default 'pending' check (status in ('pending','used','cancelled')),
  created_at  timestamptz not null default now(),
  used_at     timestamptz
);
alter table public.redemptions enable row level security;

drop policy if exists "redemptions read own or admin" on public.redemptions;
create policy "redemptions read own or admin" on public.redemptions
  for select using (profile_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------
-- Bookings: link to customers, support several services, track points
-- ---------------------------------------------------------------------
create table if not exists public.bookings (
  id            uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone_number  text not null,
  email         text,
  booking_date  date not null,
  booking_time  text not null,
  notes         text,
  status        text not null default 'pending',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

alter table public.bookings add column if not exists user_id        uuid references public.profiles(id) on delete set null;
alter table public.bookings add column if not exists service_ids    text[] not null default '{}';
alter table public.bookings add column if not exists estimated_price numeric(10,2);
alter table public.bookings add column if not exists amount_paid    numeric(10,2);
alter table public.bookings add column if not exists points_awarded integer not null default 0;
alter table public.bookings add column if not exists completed_at   timestamptz;
alter table public.bookings alter column booking_time type text using booking_time::text;

-- Older schema had a single required service_id; keep it but make it optional.
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'bookings' and column_name = 'service_id') then
    execute 'alter table public.bookings alter column service_id drop not null';
    execute 'update public.bookings set service_ids = array[service_id::text] where service_ids = ''{}'' and service_id is not null';
  end if;
end $$;

alter table public.bookings drop constraint if exists bookings_status_check;
alter table public.bookings add constraint bookings_status_check
  check (status in ('pending','confirmed','completed','cancelled'));

-- Store phone numbers in one format (2189XXXXXXXX) so bookings can be matched to accounts.
update public.bookings
   set phone_number = '218' || right(regexp_replace(phone_number, '\D', '', 'g'), 9)
 where regexp_replace(phone_number, '\D', '', 'g') ~ '^(00218|218|0)?9[1-5][0-9]{7}$'
   and phone_number !~ '^2189[1-5][0-9]{7}$';

create index if not exists bookings_user_idx on public.bookings(user_id);
create index if not exists bookings_date_idx on public.bookings(booking_date);

alter table public.bookings enable row level security;

-- The old policies let anyone read every booking (names + phone numbers). Remove them all.
do $$
declare p record;
begin
  for p in select policyname from pg_policies where schemaname = 'public' and tablename = 'bookings' loop
    execute format('drop policy %I on public.bookings', p.policyname);
  end loop;
end $$;

create policy "bookings insert pending" on public.bookings
  for insert with check (
    status = 'pending' and points_awarded = 0 and amount_paid is null
  );
create policy "bookings read own or admin" on public.bookings
  for select using (user_id = auth.uid() or public.is_admin());
create policy "bookings admin update" on public.bookings
  for update using (public.is_admin()) with check (public.is_admin());
create policy "bookings admin delete" on public.bookings
  for delete using (public.is_admin());

-- Fill in price estimate + link to a customer account by phone on insert.
create or replace function public.bookings_before_insert()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  select coalesce(sum(price), 0) into new.estimated_price
    from public.services where id = any(new.service_ids);
  -- Never trust a user_id sent by the browser: use the signed-in user, else match by phone.
  new.user_id := auth.uid();
  if new.user_id is null or not exists (select 1 from public.profiles where id = new.user_id) then
    select id into new.user_id from public.profiles where phone = new.phone_number;
  end if;
  new.status := 'pending';
  new.points_awarded := 0;
  new.amount_paid := null;
  return new;
end $$;

drop trigger if exists bookings_before_insert on public.bookings;
create trigger bookings_before_insert before insert on public.bookings
  for each row execute function public.bookings_before_insert();

-- ---------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------
create or replace function public.tier_multiplier(lifetime integer)
returns numeric language sql immutable
as $$
  select case when lifetime >= 3000 then 1.5 when lifetime >= 1000 then 1.25 else 1 end;
$$;

create or replace function public.random_code(len integer)
returns text language sql volatile
as $$
  select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '')
  from generate_series(1, len);
$$;

-- Internal: move points and write the ledger in one step.
create or replace function public._add_points(
  p_profile uuid, p_points integer, p_kind text, p_description text,
  p_booking uuid default null, p_redemption uuid default null
) returns void language plpgsql security definer set search_path = public
as $$
begin
  update public.profiles
     set points = points + p_points,
         lifetime_points = lifetime_points + greatest(p_points, 0) * (case when p_kind in ('visit','referral','welcome','adjust') then 1 else 0 end)
   where id = p_profile;
  insert into public.loyalty_transactions (profile_id, points, kind, description, booking_id, redemption_id, created_by)
  values (p_profile, p_points, p_kind, p_description, p_booking, p_redemption, auth.uid());
end $$;
revoke all on function public._add_points(uuid, integer, text, text, uuid, uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- New user → profile (+ welcome points). Metadata comes from signUp().
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  v_code text;
  v_referrer uuid;
begin
  -- Admin accounts are created by hand and have no phone metadata: skip them.
  if new.raw_user_meta_data ->> 'phone' is null then
    return new;
  end if;

  loop
    v_code := public.random_code(6);
    exit when not exists (select 1 from public.profiles where referral_code = v_code);
  end loop;

  select id into v_referrer from public.profiles
   where referral_code = upper(nullif(new.raw_user_meta_data ->> 'referral_code', ''));

  insert into public.profiles (id, full_name, phone, referral_code, referred_by)
  values (new.id,
          coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), 'عميلة'),
          new.raw_user_meta_data ->> 'phone',
          v_code, v_referrer);

  perform public._add_points(new.id, 50, 'welcome', 'هدية الترحيب');

  -- Attach earlier guest bookings made with the same phone number.
  update public.bookings set user_id = new.id
   where user_id is null and phone_number = new.raw_user_meta_data ->> 'phone';

  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- Admin: mark a booking completed and award points
-- ---------------------------------------------------------------------
create or replace function public.complete_booking(p_booking uuid, p_amount numeric)
returns integer language plpgsql security definer set search_path = public
as $$
declare
  b public.bookings;
  pr public.profiles;
  v_points integer := 0;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  if p_amount is null or p_amount < 0 then raise exception 'invalid amount'; end if;

  select * into b from public.bookings where id = p_booking for update;
  if not found then raise exception 'booking not found'; end if;
  if b.status = 'completed' then raise exception 'already completed'; end if;

  if b.user_id is null then
    select id into b.user_id from public.profiles where phone = b.phone_number;
  end if;

  if b.user_id is not null then
    select * into pr from public.profiles where id = b.user_id for update;
    v_points := floor(p_amount * public.tier_multiplier(pr.lifetime_points));
    if v_points > 0 then
      perform public._add_points(pr.id, v_points, 'visit', 'زيارة بتاريخ ' || b.booking_date, b.id);
    end if;

    -- First completed visit of a referred customer rewards the friend who invited her.
    if pr.referred_by is not null and not pr.referral_rewarded then
      perform public._add_points(pr.referred_by, 100, 'referral', 'دعوة صديقة: ' || pr.full_name);
      update public.profiles set referral_rewarded = true where id = pr.id;
    end if;
  end if;

  update public.bookings
     set status = 'completed', amount_paid = p_amount, points_awarded = v_points,
         completed_at = now(), user_id = b.user_id, updated_at = now()
   where id = p_booking;

  return v_points;
end $$;

-- ---------------------------------------------------------------------
-- Admin: manual adjustment (+/-)
-- ---------------------------------------------------------------------
create or replace function public.adjust_points(p_profile uuid, p_points integer, p_reason text)
returns void language plpgsql security definer set search_path = public
as $$
declare v_balance integer;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  select points into v_balance from public.profiles where id = p_profile for update;
  if v_balance is null then raise exception 'customer not found'; end if;
  if v_balance + p_points < 0 then raise exception 'insufficient points'; end if;
  perform public._add_points(p_profile, p_points, 'adjust', coalesce(nullif(p_reason, ''), 'تعديل يدوي'));
end $$;

-- ---------------------------------------------------------------------
-- Customer: redeem a reward
-- ---------------------------------------------------------------------
create or replace function public.redeem_reward(p_reward uuid)
returns public.redemptions language plpgsql security definer set search_path = public
as $$
declare
  r public.rewards;
  v_balance integer;
  v_code text;
  red public.redemptions;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;

  select * into r from public.rewards where id = p_reward and active;
  if not found then raise exception 'reward not available'; end if;

  select points into v_balance from public.profiles where id = auth.uid() for update;
  if v_balance is null then raise exception 'profile not found'; end if;
  if v_balance < r.points_cost then raise exception 'insufficient points'; end if;

  loop
    v_code := 'MJ-' || public.random_code(6);
    exit when not exists (select 1 from public.redemptions where code = v_code);
  end loop;

  insert into public.redemptions (profile_id, reward_id, reward_title, points_cost, code)
  values (auth.uid(), r.id, r.title, r.points_cost, v_code)
  returning * into red;

  perform public._add_points(auth.uid(), -r.points_cost, 'redeem', r.title, null, red.id);
  return red;
end $$;

-- ---------------------------------------------------------------------
-- Admin: mark a reward code used, or cancel it (refunds points)
-- ---------------------------------------------------------------------
create or replace function public.set_redemption_status(p_redemption uuid, p_status text)
returns void language plpgsql security definer set search_path = public
as $$
declare red public.redemptions;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  if p_status not in ('used','cancelled') then raise exception 'invalid status'; end if;

  select * into red from public.redemptions where id = p_redemption for update;
  if not found then raise exception 'not found'; end if;
  if red.status <> 'pending' then raise exception 'already %', red.status; end if;

  update public.redemptions
     set status = p_status, used_at = case when p_status = 'used' then now() end
   where id = p_redemption;

  if p_status = 'cancelled' then
    perform public._add_points(red.profile_id, red.points_cost, 'refund', 'إلغاء: ' || red.reward_title, null, red.id);
  end if;
end $$;

-- ---------------------------------------------------------------------
-- Customer: cancel her own pending/confirmed booking
-- ---------------------------------------------------------------------
create or replace function public.cancel_my_booking(p_booking uuid)
returns void language plpgsql security definer set search_path = public
as $$
begin
  update public.bookings set status = 'cancelled', updated_at = now()
   where id = p_booking and user_id = auth.uid() and status in ('pending','confirmed');
  if not found then raise exception 'cannot cancel'; end if;
end $$;

grant execute on function public.complete_booking(uuid, numeric)          to authenticated;
grant execute on function public.adjust_points(uuid, integer, text)       to authenticated;
grant execute on function public.redeem_reward(uuid)                      to authenticated;
grant execute on function public.set_redemption_status(uuid, text)        to authenticated;
grant execute on function public.cancel_my_booking(uuid)                  to authenticated;
