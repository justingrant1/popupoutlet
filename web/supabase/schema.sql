-- Run this in the Supabase SQL editor.

-- ---------- reviews ----------
-- Real customer reviews only. New reviews arrive through POST /api/reviews (service role):
--   * email matches a PAID order containing the product -> verified = true, status = 'published'
--   * anything else                                      -> verified = false, status = 'pending'
-- Approve a pending review by setting status = 'published' in the Table Editor.
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_handle text not null,
  author text not null,
  email text,                       -- private: never exposed to the public/anon role
  rating int not null check (rating between 1 and 5),
  title text not null,
  body text not null,
  verified boolean not null default false,
  order_id uuid,                    -- the paid order that verified this review (if any)
  status text not null default 'pending' check (status in ('pending', 'published')),
  created_at timestamptz not null default now()
);

-- Upgrade path for databases created with the previous version of this file.
-- NOTE: rows that already exist become 'pending' (hidden) until you publish them.
alter table public.reviews add column if not exists email text;
alter table public.reviews add column if not exists order_id uuid;
alter table public.reviews add column if not exists status text not null default 'pending';
alter table public.reviews alter column verified set default false;

create index if not exists reviews_handle_idx on public.reviews (product_handle);
-- one review per email per product
create unique index if not exists reviews_one_per_email
  on public.reviews (product_handle, lower(email)) where email is not null;

alter table public.reviews enable row level security;

-- public can read PUBLISHED reviews only
drop policy if exists "reviews readable" on public.reviews;
drop policy if exists "published reviews readable" on public.reviews;
create policy "published reviews readable" on public.reviews
  for select using (status = 'published');
-- writes only via service role (bypasses RLS), so no insert policy for anon.

-- Keep the email column private: the anon key is public, so only grant the safe columns.
revoke all on public.reviews from anon, authenticated;
grant select (id, product_handle, author, rating, title, body, verified, created_at, status)
  on public.reviews to anon, authenticated;

-- If an earlier version of this project seeded AI-generated reviews, remove them (they have no
-- email). Uncomment and run once:
-- delete from public.reviews where email is null;

-- ---------- orders ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  stripe_session_id text unique,
  stripe_payment_intent text,
  email text,
  amount_total int,          -- cents
  currency text default 'usd',
  status text default 'pending', -- pending | paid | failed
  created_at timestamptz not null default now()
);
create index if not exists orders_session_idx on public.orders (stripe_session_id);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete cascade,
  product_handle text not null,
  sku text not null,
  title text not null,
  variant text,
  unit_amount int not null,  -- cents
  quantity int not null
);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
-- No anon policies: orders are read/written only by the service role on the server.
