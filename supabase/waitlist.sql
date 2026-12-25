-- The website's waiting list. Safe to run again. Only the website's server can add to it; read it in the Supabase Table Editor.
create table if not exists public.waitlist (
  email text primary key check (email = lower(email) and char_length(email) <= 254 and email like '%_@_%._%'),
  platform text not null check (platform in ('ios', 'android', 'both')),
  created_at timestamptz not null default now()
);
alter table public.waitlist enable row level security;
revoke all on public.waitlist from public, anon, authenticated;
grant select, insert, delete on public.waitlist to service_role;
