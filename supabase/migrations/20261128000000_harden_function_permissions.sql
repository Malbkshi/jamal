-- Tighten permissions flagged by the Supabase security advisor.

alter function public.tier_multiplier(integer) set search_path = public;
alter function public.random_code(integer) set search_path = public;

-- Trigger functions are never called directly
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.bookings_before_insert() from public, anon, authenticated;

-- Customer/admin actions: signed-in users only (admin ones also check is_admin() inside)
revoke execute on function public.complete_booking(uuid, numeric) from public, anon;
revoke execute on function public.adjust_points(uuid, integer, text) from public, anon;
revoke execute on function public.redeem_reward(uuid) from public, anon;
revoke execute on function public.set_redemption_status(uuid, text) from public, anon;
revoke execute on function public.cancel_my_booking(uuid) from public, anon;
grant execute on function public.complete_booking(uuid, numeric) to authenticated;
grant execute on function public.adjust_points(uuid, integer, text) to authenticated;
grant execute on function public.redeem_reward(uuid) to authenticated;
grant execute on function public.set_redemption_status(uuid, text) to authenticated;
grant execute on function public.cancel_my_booking(uuid) to authenticated;

-- Service catalogue is public, read-only
drop policy if exists "services public read" on public.services;
create policy "services public read" on public.services for select using (true);
