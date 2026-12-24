-- Run after schema.sql. Safe to run again.

-- Summarises one month for every user. Called by the monthly cron job with the service role key.
create or replace function public.archive_month(target date) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  first_day date := date_trunc('month', target)::date;
  next_month date := (date_trunc('month', target) + interval '1 month')::date;
  archived integer;
begin
  insert into public.archived_months as a (user_id, month_start, total_salahs, tahajjud_days, consistency_score)
  select user_id, first_day, coalesce(p.total, 0), coalesce(t.nights, 0),
         round(100.0 * coalesce(p.total, 0) / (5 * (next_month - first_day)), 2)
  from (select user_id, count(*) as total from public.daily_prayers
        where status in ('on_time', 'late') and prayer_date >= first_day and prayer_date < next_month group by user_id) p
  full join (select user_id, count(*) as nights from public.tahajjud_logs
        where log_date >= first_day and log_date < next_month group by user_id) t using (user_id)
  on conflict (user_id, month_start) do update
    set total_salahs = excluded.total_salahs, tahajjud_days = excluded.tahajjud_days, consistency_score = excluded.consistency_score;
  get diagnostics archived = row_count;
  return archived;
end $$;
revoke execute on function public.archive_month(date) from public, anon, authenticated;
grant execute on function public.archive_month(date) to service_role;

-- Lets a signed-in user delete their own account. Every table cascades from auth.users.
create or replace function public.delete_my_account() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
