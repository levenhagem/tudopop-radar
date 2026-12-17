create extension if not exists pg_cron;
create extension if not exists pg_net;
create table public.garimpo_runs(day date not null, slot int not null, started timestamptz default now(),primary key(day,slot));
create table public.garimpo_cache(show_name text primary key, collected timestamptz default now(), videos jsonb not null);
alter table public.garimpo_runs enable row level security;
alter table public.garimpo_cache enable row level security;
revoke all on public.garimpo_runs,public.garimpo_cache from public,anon,authenticated;
grant select,insert,update on public.garimpo_cache to service_role;
create function public.garimpo_reserve(manual boolean) returns boolean language plpgsql security definer set search_path='' as $$
declare t timestamp:=now() at time zone 'America/Los_Angeles'; s int:=floor(extract(hour from t)/6);
begin
perform pg_advisory_xact_lock(675332);
if manual then select coalesce(max(slot),3)+1 into s from public.garimpo_runs where day=t::date and slot>=4; end if;
if s>=24 then return false; end if;
insert into public.garimpo_runs(day,slot) values(t::date,s) on conflict do nothing;
return found;
end $$;
revoke all on function public.garimpo_reserve(boolean) from public,anon,authenticated;
grant execute on function public.garimpo_reserve(boolean) to service_role;
select cron.schedule('garimpo-coleta','5 3,9,15,21 * * *',$$select net.http_post(url:='https://lpgncfjzpxoemupiyazh.supabase.co/functions/v1/garimpo',body:='{"auto":true}'::jsonb,timeout_milliseconds:=90000)$$);
select cron.schedule('garimpo-limpeza','15 2 * * *',$$delete from public.garimpo_cache where collected<now()-interval '28 days';delete from public.garimpo_runs where day<current_date-31$$);