-- Google sign-in: the auth trigger skips users without phone metadata, so a
-- Google account starts with no profile. The customer then finishes her
-- membership here with her name and phone number.
create or replace function public.complete_profile(p_full_name text, p_phone text, p_referral_code text default null)
returns void language plpgsql security definer set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_code text;
  v_referrer uuid;
begin
  if v_uid is null then raise exception 'not allowed'; end if;
  if public.is_admin() then raise exception 'not allowed'; end if;
  if exists (select 1 from public.profiles where id = v_uid) then raise exception 'profile exists'; end if;
  if p_phone is null or p_phone !~ '^2189[1-5][0-9]{7}$' then raise exception 'invalid phone'; end if;
  if coalesce(length(trim(p_full_name)), 0) < 2 then raise exception 'invalid name'; end if;
  if exists (select 1 from public.profiles where phone = p_phone) then raise exception 'phone taken'; end if;

  loop
    v_code := public.random_code(6);
    exit when not exists (select 1 from public.profiles where referral_code = v_code);
  end loop;

  select id into v_referrer from public.profiles
   where referral_code = upper(nullif(trim(p_referral_code), ''));

  insert into public.profiles (id, full_name, phone, referral_code, referred_by)
  values (v_uid, left(trim(p_full_name), 80), p_phone, v_code, v_referrer);

  perform public._add_points(v_uid, 50, 'welcome', 'هدية الترحيب');

  update public.bookings set user_id = v_uid
   where user_id is null and phone_number = p_phone;
end $$;

revoke execute on function public.complete_profile(text, text, text) from public, anon;
grant execute on function public.complete_profile(text, text, text) to authenticated;
