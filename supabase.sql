-- NEXSPEND SUPABASE DATABASE SETUP
-- Run this whole script in Supabase Dashboard > SQL Editor.
-- Row Level Security ensures users can access only their own records.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  starting_balance numeric(12,2) not null default 0 check (starting_balance >= 0),
  monthly_budget numeric(12,2) not null default 1 check (monthly_budget > 0),
  monthly_income numeric(12,2) null check (monthly_income is null or monthly_income >= 0),
  setup_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  amount numeric(12,2) not null check (amount > 0),
  category text not null,
  spent_on date not null,
  note text null check (note is null or char_length(note) <= 300),
  type text not null default 'expense' check (type in ('expense')),
  created_at timestamptz not null default now()
);

create index if not exists transactions_user_date_idx
on public.transactions(user_id, spent_on desc);

alter table public.profiles enable row level security;
alter table public.transactions enable row level security;

drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
on public.profiles for select to authenticated
using (auth.uid() = id);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
on public.profiles for insert to authenticated
with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
on public.profiles for update to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "Users can view their own transactions" on public.transactions;
create policy "Users can view their own transactions"
on public.transactions for select to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can insert their own transactions" on public.transactions;
create policy "Users can insert their own transactions"
on public.transactions for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own transactions" on public.transactions;
create policy "Users can delete their own transactions"
on public.transactions for delete to authenticated
using (auth.uid() = user_id);

-- Allow authenticated users to update their own profile.
-- Do not expose the service_role key in frontend code.
