alter table public.live_consults add column if not exists guest_token uuid;
create index if not exists live_consults_guest_token_idx on public.live_consults (guest_token) where guest_token is not null;

create or replace function public.request_guest_token() returns uuid
language sql stable
set search_path = public
as $$ select nullif(current_setting('request.headers', true)::jsonb ->> 'x-lx-guest-token', '')::uuid $$;

grant execute on function public.request_guest_token() to anon, authenticated;

grant insert (client_name, client_phone, other_parties, question, channel, is_emergency, requested_lawyer_id, guest_token) on public.live_consults to anon;
grant select on public.live_consults to anon;
grant update (status) on public.live_consults to anon;
grant select on public.live_consult_messages to anon;
grant insert (consult_id, sender_role, body) on public.live_consult_messages to anon;

drop policy if exists "Guest creates request" on public.live_consults;
create policy "Guest creates request" on public.live_consults for insert to anon, authenticated
  with check (client_id is null and guest_token is not null and status = 'waiting' and lawyer_id is null
    and started_at is null and billable_minutes = 0 and billing_status = 'none');

drop policy if exists "Guest reads own request" on public.live_consults;
create policy "Guest reads own request" on public.live_consults for select to anon, authenticated
  using (guest_token is not null and guest_token = public.request_guest_token());

drop policy if exists "Guest ends own request" on public.live_consults;
create policy "Guest ends own request" on public.live_consults for update to anon, authenticated
  using (guest_token is not null and guest_token = public.request_guest_token())
  with check (guest_token is not null and guest_token = public.request_guest_token());

drop policy if exists "Guest reads messages" on public.live_consult_messages;
create policy "Guest reads messages" on public.live_consult_messages for select to anon, authenticated
  using (consult_id in (select id from public.live_consults where guest_token is not null and guest_token = public.request_guest_token()));

drop policy if exists "Guest sends messages" on public.live_consult_messages;
create policy "Guest sends messages" on public.live_consult_messages for insert to anon, authenticated
  with check (sender_id is null and sender_role = 'client' and consult_id in (select id from public.live_consults where guest_token is not null and guest_token = public.request_guest_token() and status = 'in_progress'));