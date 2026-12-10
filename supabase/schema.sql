-- CLIP COMMAND V2 — Stage 1 Foundation Schema (PostgreSQL / Supabase)
-- Primary currency: MYR | Initial budget: RM0 (Free tier compatible)

create extension if not exists "pgcrypto";

-- 1. User Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  business_name text default 'CLIP COMMAND',
  primary_currency text not null default 'MYR',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. User Settings (Theme, Division Defaults, Future SaaS Ready)
create table if not exists public.user_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  theme_mode text not null default 'dark' check (theme_mode in ('dark', 'light')),
  default_division text not null default 'all' check (default_division in ('all', 'creator', 'ecommerce')),
  default_timeframe text not null default 'monthly' check (default_timeframe in ('daily', 'weekly', 'monthly', 'annual')),
  plan_tier text not null default 'free_personal',
  updated_at timestamptz not null default now(),
  unique (user_id)
);

-- 3. Unified Financial Transactions (Creator + E-commerce)
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  entry_type text not null check (entry_type in ('income', 'expense')),
  division text not null check (division in ('creator', 'ecommerce')),
  category text not null,
  source_platform text,
  reference_code text,
  description text not null,
  original_currency text not null default 'MYR',
  original_amount numeric(12, 2) not null check (original_amount >= 0),
  exchange_rate numeric(12, 6) not null default 1.000000 check (exchange_rate > 0),
  myr_amount numeric(12, 2) not null check (myr_amount >= 0),
  payment_status text not null default 'Pending' check (
    payment_status in (
      'Expected',
      'Pending',
      'Approved',
      'Processing',
      'Paid',
      'Rejected',
      'Cancelled',
      'Refunded'
    )
  ),
  transaction_date date not null default current_date,
  expected_payment_date date,
  actual_payment_date date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Income View / Ledger Table
create table if not exists public.income (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  transaction_id uuid references public.transactions (id) on delete set null,
  division text not null check (division in ('creator', 'ecommerce')),
  category text not null,
  description text not null,
  myr_amount numeric(12, 2) not null check (myr_amount >= 0),
  payment_status text not null default 'Pending',
  received_on date,
  created_at timestamptz not null default now()
);

-- 5. Expense Ledger Table
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  transaction_id uuid references public.transactions (id) on delete set null,
  division text not null check (division in ('creator', 'ecommerce')),
  category text not null,
  merchant_or_supplier text,
  description text not null,
  myr_amount numeric(12, 2) not null check (myr_amount >= 0),
  payment_status text not null default 'Paid',
  incurred_on date not null default current_date,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security on all tables
alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.transactions enable row level security;
alter table public.income enable row level security;
alter table public.expenses enable row level security;

-- Policies: Users can only access their own records
create policy "profiles_owner_all" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "user_settings_owner_all" on public.user_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "transactions_owner_all" on public.transactions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "income_owner_all" on public.income
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "expenses_owner_all" on public.expenses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
