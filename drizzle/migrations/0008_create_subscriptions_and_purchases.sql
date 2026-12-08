create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  stripe_subscription_id text not null unique,
  stripe_customer_id text not null,
  product_id text not null,
  price_id text not null,
  status text not null default 'active',
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean default false,
  environment text not null default 'sandbox',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_subscriptions_user_id on public.subscriptions(user_id);
create index idx_subscriptions_stripe_id on public.subscriptions(stripe_subscription_id);

grant select on public.subscriptions to authenticated;
grant all on public.subscriptions to service_role;

alter table public.subscriptions enable row level security;

create policy "Users can view own subscription"
  on public.subscriptions for select
  to authenticated
  using (auth.uid() = user_id);

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  stripe_session_id text not null unique,
  stripe_customer_id text,
  price_id text not null,
  product_name text,
  amount_cents integer,
  currency text default 'cad',
  status text not null default 'paid',
  environment text not null default 'sandbox',
  created_at timestamptz default now()
);

create index idx_purchases_user_id on public.purchases(user_id);

grant select on public.purchases to authenticated;
grant all on public.purchases to service_role;

alter table public.purchases enable row level security;

create policy "Users can view own purchases"
  on public.purchases for select
  to authenticated
  using (auth.uid() = user_id);