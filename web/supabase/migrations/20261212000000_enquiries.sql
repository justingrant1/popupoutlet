-- PopupOutlet: contact + trade enquiries.
-- NOT APPLIED. Review, then run once in the Supabase SQL editor of the STAGING project first,
-- and only run it against production after explicit approval.
--
-- Security model
--   * Row Level Security is ON and there are NO policies for the anon / authenticated roles, so the
--     public API key can neither read nor write this table. Only the server (service role key, used
--     by /api/contact) can insert, and only staff using the dashboard / service role can read.
--   * Column CHECKs mirror the API validation, so bad data is rejected even if the API is bypassed.
--   * enquiry_rate is a tiny per-IP-hash counter used by /api/contact for durable rate limiting
--     (serverless instances do not share memory). IPs are stored only as a salted SHA-256 hash.

create table if not exists public.enquiries (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  kind          text not null check (kind in ('contact', 'trade')),
  topic         text check (topic is null or char_length(topic) <= 40),
  name          text not null check (char_length(name) between 2 and 100),
  email         text not null check (char_length(email) between 5 and 200 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'),
  phone         text check (phone is null or char_length(phone) <= 40),
  order_number  text check (order_number is null or char_length(order_number) <= 70),
  project       text check (project is null or char_length(project) <= 100),
  model         text check (model is null or char_length(model) <= 140),
  quantity      integer check (quantity is null or quantity between 1 and 100000),
  message       text not null check (char_length(message) between 5 and 2000),
  page          text check (page is null or char_length(page) <= 200),
  ip_hash       text,
  user_agent    text check (user_agent is null or char_length(user_agent) <= 300),
  email_status  text not null default 'pending' check (email_status in ('pending', 'sent', 'failed', 'skipped')),
  status        text not null default 'new' check (status in ('new', 'in_progress', 'answered', 'spam'))
);

create index if not exists enquiries_created_idx on public.enquiries (created_at desc);
create index if not exists enquiries_status_idx  on public.enquiries (status);

alter table public.enquiries enable row level security;
-- Deliberately no policies: anon / authenticated get nothing. service_role bypasses RLS.
revoke all on public.enquiries from anon, authenticated;

-- ---------- durable rate limiting ----------
create table if not exists public.enquiry_rate (
  ip_hash      text not null,
  window_start timestamptz not null,
  hits         integer not null default 1,
  primary key (ip_hash, window_start)
);
alter table public.enquiry_rate enable row level security;
revoke all on public.enquiry_rate from anon, authenticated;

-- Atomically count a submission and tell the caller whether it is still within the limit.
-- 5 submissions per IP hash per rolling hour bucket.
create or replace function public.enquiry_rate_hit(p_ip_hash text, p_limit integer default 5)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  bucket timestamptz := date_trunc('hour', now());
  total  integer;
begin
  insert into public.enquiry_rate (ip_hash, window_start, hits)
  values (p_ip_hash, bucket, 1)
  on conflict (ip_hash, window_start) do update set hits = public.enquiry_rate.hits + 1
  returning hits into total;

  -- housekeeping: drop buckets older than a day
  delete from public.enquiry_rate where window_start < now() - interval '1 day';

  return total <= p_limit;
end;
$$;
revoke all on function public.enquiry_rate_hit(text, integer) from public, anon, authenticated;
grant execute on function public.enquiry_rate_hit(text, integer) to service_role;
